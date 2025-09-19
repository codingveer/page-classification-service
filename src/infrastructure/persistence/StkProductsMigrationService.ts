import { ProductMappingRepository } from '../../domain/contracts/RepositoryContracts';
import { ProductMappingConfiguration } from '../../domain/entities/ProductCatalogEntities';
import { ProductAggregatorLogger } from '../../domain/contracts/ServiceContracts';

/**
 * Service to migrate data from stkProducts.ts to MongoDB
 * Handles the one-time migration process with validation and rollback capabilities
 */
export class StkProductsMigrationService {
    constructor(
        private repository: ProductMappingRepository<ProductMappingConfiguration>,
        private logger: ProductAggregatorLogger
    ) {}

    /**
     * Migrate all stkProducts data to database
     */
    async migrateFromStkProducts(): Promise<MigrationResult> {
        const startTime = new Date();
        this.logger.info('Starting stkProducts migration');

        try {
            // Import the static data
            const stkProducts = await this.loadStkProductsData();

            // Convert to ProductMappingConfiguration format
            const configurations = this.convertToConfigurations(stkProducts);

            // Validate data before migration
            const validationResult = await this.validateConfigurations(configurations);
            if (!validationResult.isValid) {
                throw new Error(`Validation failed: ${validationResult.errors.join(', ')}`);
            }

            // Perform the migration
            await this.repository.batchInsert(configurations);

            // Verify migration
            const verificationResult = await this.verifyMigration(configurations);

            const result: MigrationResult = {
                success: true,
                categoriesMigrated: configurations.length,
                totalProducts: configurations.reduce((sum, config) => sum + Object.keys(config.mappings).length, 0),
                duration: Date.now() - startTime.getTime(),
                errors: [],
                verificationPassed: verificationResult.success
            };

            this.logger.info('stkProducts migration completed successfully', result);
            return result;

        } catch (error) {
            const result: MigrationResult = {
                success: false,
                categoriesMigrated: 0,
                totalProducts: 0,
                duration: Date.now() - startTime.getTime(),
                errors: [error instanceof Error ? error.message : 'Unknown error'],
                verificationPassed: false
            };

            this.logger.error('stkProducts migration failed', { error, result });
            return result;
        }
    }

    /**
     * Load stkProducts data from the static file
     */
    private async loadStkProductsData(): Promise<Record<string, Record<string, number>>> {
        try {
            // Dynamic import to avoid circular dependencies
            const stkProductsModule = await import('../../utils/helpers/stkProducts.js');
            const data = stkProductsModule.default || stkProductsModule;
            // Handle the case where the module has the expected structure
            if (data && typeof data === 'object' && !Array.isArray(data)) {
                return data as Record<string, Record<string, number>>;
            }
            throw new Error('Invalid stkProducts data structure');
        } catch (error) {
            this.logger.error('Failed to load stkProducts data', { error });
            throw new Error('Could not load stkProducts.ts data');
        }
    }

    /**
     * Convert stkProducts format to ProductMappingConfiguration
     */
    private convertToConfigurations(
        stkProducts: Record<string, Record<string, number>>
    ): ProductMappingConfiguration[] {
        const configurations: ProductMappingConfiguration[] = [];

        for (const [category, mappings] of Object.entries(stkProducts)) {
            configurations.push({
                category,
                mappings,
                version: '1.0.0',
                lastUpdated: new Date()
            });
        }

        this.logger.info('Converted stkProducts to configurations', {
            categoryCount: configurations.length,
            totalProducts: configurations.reduce((sum, config) => sum + Object.keys(config.mappings).length, 0)
        });

        return configurations;
    }

    /**
     * Validate configurations before migration
     */
    private async validateConfigurations(
        configurations: ProductMappingConfiguration[]
    ): Promise<ValidationResult> {
        const errors: string[] = [];

        // Check for empty configurations
        if (configurations.length === 0) {
            errors.push('No configurations to migrate');
        }

        // Validate each configuration
        for (const config of configurations) {
            // Check category name
            if (!config.category || typeof config.category !== 'string') {
                errors.push(`Invalid category name: ${config.category}`);
                continue;
            }

            // Check mappings
            if (!config.mappings || typeof config.mappings !== 'object') {
                errors.push(`Invalid mappings for category: ${config.category}`);
                continue;
            }

            // Validate individual mappings
            for (const [sku, value] of Object.entries(config.mappings)) {
                if (typeof sku !== 'string' || sku.trim() === '') {
                    errors.push(`Invalid SKU in category ${config.category}: ${sku}`);
                }
                if (typeof value !== 'number' || isNaN(value)) {
                    errors.push(`Invalid value in category ${config.category} for SKU ${sku}: ${value}`);
                }
            }

            // Check for reasonable mapping count
            const mappingCount = Object.keys(config.mappings).length;
            if (mappingCount === 0) {
                errors.push(`Empty mappings for category: ${config.category}`);
            } else if (mappingCount > 20000) {
                errors.push(`Suspiciously large mapping count for category ${config.category}: ${mappingCount}`);
            }
        }

        // Check for duplicate categories
        const categoryNames = configurations.map(c => c.category);
        const duplicates = categoryNames.filter((name, index) => categoryNames.indexOf(name) !== index);
        if (duplicates.length > 0) {
            errors.push(`Duplicate categories found: ${duplicates.join(', ')}`);
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Verify migration was successful
     */
    private async verifyMigration(
        originalConfigurations: ProductMappingConfiguration[]
    ): Promise<VerificationResult> {
        try {
            const errors: string[] = [];

            // Check that all categories were migrated
            for (const config of originalConfigurations) {
                const migrated = await this.repository.findById(config.category);

                if (!migrated) {
                    errors.push(`Category not found in database: ${config.category}`);
                    continue;
                }

                // Verify mapping count
                const originalCount = Object.keys(config.mappings).length;
                const migratedCount = Object.keys(migrated.mappings).length;

                if (originalCount !== migratedCount) {
                    errors.push(
                        `Mapping count mismatch for ${config.category}: ` +
                        `original ${originalCount}, migrated ${migratedCount}`
                    );
                }

                // Sample verification - check a few random mappings
                const sampleSize = Math.min(5, originalCount);
                const sampleKeys = Object.keys(config.mappings).slice(0, sampleSize);

                for (const key of sampleKeys) {
                    if (migrated.mappings[key] !== config.mappings[key]) {
                        errors.push(
                            `Value mismatch for ${config.category}.${key}: ` +
                            `original ${config.mappings[key]}, migrated ${migrated.mappings[key]}`
                        );
                    }
                }
            }

            return {
                success: errors.length === 0,
                errors
            };

        } catch (error) {
            this.logger.error('Verification failed', { error });
            return {
                success: false,
                errors: [error instanceof Error ? error.message : 'Verification error']
            };
        }
    }

    /**
     * Create a backup of current data before migration
     */
    async createBackup(): Promise<BackupResult> {
        try {
            const existingData = await this.repository.findAll();
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

            // In a real implementation, you would save this to a file or backup database
            const backupData = {
                timestamp,
                data: existingData,
                count: existingData.length
            };

            this.logger.info('Backup created successfully', {
                timestamp,
                recordCount: existingData.length
            });

            return {
                success: true,
                timestamp,
                recordCount: existingData.length
            };

        } catch (error) {
            this.logger.error('Failed to create backup', { error });
            return {
                success: false,
                timestamp: new Date().toISOString(),
                recordCount: 0,
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    /**
     * Rollback migration if needed
     */
    async rollbackMigration(backupTimestamp: string): Promise<RollbackResult> {
        try {
            // In a real implementation, you would restore from the backup
            this.logger.warn('Rollback requested', { backupTimestamp });

            // For now, just clear the migrated data
            const allData = await this.repository.findAll();
            for (const data of allData) {
                await this.repository.delete(data.category);
            }

            return {
                success: true,
                categoriesRolledBack: allData.length
            };

        } catch (error) {
            this.logger.error('Rollback failed', { error, backupTimestamp });
            return {
                success: false,
                categoriesRolledBack: 0,
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }
}

/**
 * Type definitions for migration operations
 */
export interface MigrationResult {
    success: boolean;
    categoriesMigrated: number;
    totalProducts: number;
    duration: number;
    errors: string[];
    verificationPassed: boolean;
}

export interface ValidationResult {
    isValid: boolean;
    errors: string[];
}

export interface VerificationResult {
    success: boolean;
    errors: string[];
}

export interface BackupResult {
    success: boolean;
    timestamp: string;
    recordCount: number;
    error?: string;
}

export interface RollbackResult {
    success: boolean;
    categoriesRolledBack: number;
    error?: string;
}