// Using centralized types for cleaner imports
import {
    ProductMappingConfiguration,
    ProductMappingRepository,
    ProductCacheService,
    ProductAggregatorLogger,
    MappingStatistics,
    CategoryMapping,
    BatchMappingUpdate,
    BatchUpdateResult
} from '../../types';
import { ProductCatalogMappingServiceInterface } from './ProductCatalogMappingService';

/**
 * Database-backed implementation of ProductCatalogMappingService
 * Provides caching, batch operations, and optimized data access patterns
 */
export class DatabaseProductMappingService implements ProductCatalogMappingServiceInterface {
    private readonly CACHE_TTL = 3600; // 1 hour
    private readonly CACHE_PREFIX = 'product_mapping:';

    constructor(
        private repository: ProductMappingRepository<ProductMappingConfiguration>,
        private cacheService: ProductCacheService,
        private logger: ProductAggregatorLogger
    ) {}

    async getCategoryMapping(category: string): Promise<Record<string, number> | null> {
        const cacheKey = `${this.CACHE_PREFIX}${category}`;

        try {
            // Try cache first
            const cached = await this.cacheService.get<Record<string, number>>(cacheKey);
            if (cached) {
                this.logger.debug('Cache hit for category mapping', { category });
                return cached;
            }

            // Fallback to database
            const mapping = await this.repository.findById(category);
            if (!mapping) {
                this.logger.debug('Category mapping not found', { category });
                return null;
            }

            // Cache the result
            await this.cacheService.set(cacheKey, mapping.mappings, this.CACHE_TTL);

            this.logger.info('Category mapping retrieved from database', {
                category,
                productCount: Object.keys(mapping.mappings).length
            });

            return mapping.mappings;
        } catch (error) {
            this.logger.error('Failed to get category mapping', { category, error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    async getAllCategoryMappings(): Promise<Record<string, Record<string, number>>> {
        const cacheKey = `${this.CACHE_PREFIX}all`;

        try {
            // Try cache first
            const cached = await this.cacheService.get<Record<string, Record<string, number>>>(cacheKey);
            if (cached) {
                this.logger.debug('Cache hit for all category mappings');
                return cached;
            }

            // Fallback to database
            const mappings = await this.repository.findAll();
            const result: Record<string, Record<string, number>> = {};

            mappings.forEach(mapping => {
                result[mapping.category] = mapping.mappings;
            });

            // Cache the result with shorter TTL for bulk data
            await this.cacheService.set(cacheKey, result, this.CACHE_TTL / 2);

            this.logger.info('All category mappings retrieved from database', {
                categoryCount: mappings.length,
                totalProducts: Object.values(result).reduce((sum, m) => sum + Object.keys(m).length, 0)
            });

            return result;
        } catch (error) {
            this.logger.error('Failed to get all category mappings', { error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    async setCategoryMapping(category: string, mappings: Record<string, number>): Promise<void> {
        try {
            const configuration: ProductMappingConfiguration = {
                category,
                mappings,
                version: '1.0.0',
                lastUpdated: new Date()
            };

            await this.repository.save(configuration);

            // Invalidate related cache entries
            await this.invalidateCategoryCache(category);

            this.logger.info('Category mapping updated successfully', {
                category,
                productCount: Object.keys(mappings).length
            });
        } catch (error) {
            this.logger.error('Failed to set category mapping', { category, error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    async invalidateCategoryCache(category?: string): Promise<void> {
        try {
            if (category) {
                // Invalidate specific category
                const cacheKey = `${this.CACHE_PREFIX}${category}`;
                await this.cacheService.delete(cacheKey);
                this.logger.debug('Invalidated cache for category', { category });
            }

            // Always invalidate the "all" cache
            await this.cacheService.delete(`${this.CACHE_PREFIX}all`);

            this.logger.info('Cache invalidated successfully', { category: category || 'all' });
        } catch (error) {
            this.logger.error('Failed to invalidate cache', { category, error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    async validateMappingConfiguration(mappingConfig: ProductMappingConfiguration): Promise<boolean> {
        const { category, mappings } = mappingConfig;
        try {
            // Basic validation rules
            if (!category || typeof category !== 'string') {
                this.logger.warn('Invalid category provided', { category });
                return false;
            }

            if (!mappings || typeof mappings !== 'object') {
                this.logger.warn('Invalid mappings provided', { category });
                return false;
            }

            // Validate each mapping entry
            for (const [sku, value] of Object.entries(mappings)) {
                if (typeof sku !== 'string' || sku.trim() === '') {
                    this.logger.warn('Invalid SKU in mapping', { category, sku });
                    return false;
                }

                if (typeof value !== 'number' || isNaN(value)) {
                    this.logger.warn('Invalid value in mapping', { category, sku, value });
                    return false;
                }
            }

            const productCount = Object.keys(mappings).length;
            if (productCount === 0) {
                this.logger.warn('Empty mappings not allowed', { category });
                return false;
            }

            // Warn about very large mappings (performance concern)
            if (productCount > 10000) {
                this.logger.warn('Large mapping detected - consider splitting', {
                    category,
                    productCount
                });
            }

            this.logger.debug('Mapping configuration validated successfully', {
                category,
                productCount
            });

            return true;
        } catch (error) {
            this.logger.error('Failed to validate mapping configuration', { category, error: error instanceof Error ? error.message : 'Unknown error' });
            return false;
        }
    }

    async getCatalogMappingStatistics(): Promise<MappingStatistics> {
        try {
            // Try cache first
            const cacheKey = `${this.CACHE_PREFIX}stats`;
            const cached = await this.cacheService.get<MappingStatistics>(cacheKey);
            if (cached) {
                return cached;
            }

            // Get fresh statistics from repository
            const mappings = await this.repository.findAll();

            const stats: MappingStatistics = {
                totalCategories: mappings.length,
                totalProducts: 0,
                totalMappings: 0,
                averageProductsPerCategory: 0,
                largestCategory: '',
                largestCategorySize: 0,
                smallestCategory: '',
                smallestCategorySize: Number.MAX_SAFE_INTEGER,
                lastUpdated: new Date(0)
            };

            mappings.forEach(mapping => {
                const productCount = Object.keys(mapping.mappings).length;
                stats.totalProducts += productCount;
                stats.totalMappings += productCount;

                if (productCount > stats.largestCategorySize) {
                    stats.largestCategory = mapping.category;
                    stats.largestCategorySize = productCount;
                }

                if (productCount < stats.smallestCategorySize) {
                    stats.smallestCategory = mapping.category;
                    stats.smallestCategorySize = productCount;
                }

                if (mapping.lastUpdated && mapping.lastUpdated > stats.lastUpdated) {
                    stats.lastUpdated = mapping.lastUpdated;
                }
            });

            stats.averageProductsPerCategory = stats.totalCategories > 0
                ? Math.round(stats.totalProducts / stats.totalCategories)
                : 0;

            // Reset smallest category size if no mappings found
            if (stats.smallestCategorySize === Number.MAX_SAFE_INTEGER) {
                stats.smallestCategorySize = 0;
            }

            // Cache statistics for 10 minutes
            await this.cacheService.set(cacheKey, stats, 600);

            this.logger.info('Mapping statistics calculated', stats);

            return stats;
        } catch (error) {
            this.logger.error('Failed to get mapping statistics', { error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    /**
     * Find products by SKU across all categories
     */
    async findProductBySku(sku: string): Promise<CategoryMapping[]> {
        const cacheKey = `${this.CACHE_PREFIX}sku:${sku}`;

        try {
            // Try cache first
            const cached = await this.cacheService.get<CategoryMapping[]>(cacheKey);
            if (cached) {
                this.logger.debug('Cache hit for SKU lookup', { sku });
                return cached;
            }

            // Search in database
            const mappings = await this.repository.findAll();
            const results: CategoryMapping[] = [];

            mappings.forEach(mapping => {
                if (mapping.mappings[sku] !== undefined) {
                    results.push({
                        category: mapping.category,
                        value: mapping.mappings[sku]
                    });
                }
            });

            // Cache the result for 30 minutes
            await this.cacheService.set(cacheKey, results, 1800);

            this.logger.debug('SKU lookup completed', {
                sku,
                categoriesFound: results.length
            });

            return results;
        } catch (error) {
            this.logger.error('Failed to find product by SKU', { sku, error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    /**
     * Batch update multiple categories
     */
    async batchUpdateMappings(updates: BatchMappingUpdate[]): Promise<BatchUpdateResult> {
        const result: BatchUpdateResult = {
            successful: [],
            failed: [],
            totalProcessed: updates.length
        };

        this.logger.info('Starting batch mapping update', {
            totalUpdates: updates.length
        });

        for (const update of updates) {
            try {
                // Validate before updating
                const mappingConfig: ProductMappingConfiguration = {
                    category: update.category,
                    mappings: update.mappings,
                    version: '1.0.0',
                    lastUpdated: new Date()
                };
                const isValid = await this.validateMappingConfiguration(mappingConfig);

                if (!isValid) {
                    result.failed.push({
                        category: update.category,
                        error: 'Validation failed'
                    });
                    continue;
                }

                await this.setCategoryMapping(update.category, update.mappings);
                result.successful.push(update.category);

            } catch (error) {
                result.failed.push({
                    category: update.category,
                    error: error instanceof Error ? error.message : 'Unknown error'
                });
            }
        }

        this.logger.info('Batch mapping update completed', {
            successful: result.successful.length,
            failed: result.failed.length,
            totalProcessed: result.totalProcessed
        });

        return result;
    }

    // Backward compatibility methods
    async getMapping(category: string): Promise<Record<string, number> | null> {
        return this.getCategoryMapping(category);
    }

    async getAllMappings(): Promise<Record<string, Record<string, number>>> {
        return this.getAllCategoryMappings();
    }

    async setMapping(category: string, mappings: Record<string, number>): Promise<void> {
        return this.setCategoryMapping(category, mappings);
    }

    async invalidateCache(category?: string): Promise<void> {
        return this.invalidateCategoryCache(category);
    }

    async validateMapping(mappingConfig: ProductMappingConfiguration): Promise<boolean> {
        return this.validateMappingConfiguration(mappingConfig);
    }

    async getMappingStats(): Promise<{
        totalCategories: number;
        totalMappings: number;
        lastUpdated: Date | null;
    }> {
        const stats = await this.getCatalogMappingStatistics();
        return {
            totalCategories: stats.totalCategories,
            totalMappings: stats.totalMappings,
            lastUpdated: stats.lastUpdated
        };
    }
}

// Type definitions moved to src/types/application/services.ts for centralized management