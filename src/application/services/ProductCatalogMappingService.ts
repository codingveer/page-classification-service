/**
 * Product Catalog Mapping Service
 * Manages the mapping configurations for product catalog aggregation
 * Handles category-based product ID mappings with caching and validation
 */

import { ProductMappingConfiguration } from '../../domain/entities/ProductCatalogEntities';
import { ProductCacheService, ProductAggregatorLogger } from '../../domain/contracts/ServiceContracts';
import { ProductMappingRepository } from '../../domain/contracts/RepositoryContracts';

export class ProductCatalogMappingService {
    constructor(
        private readonly mappingRepository: ProductMappingRepository<ProductMappingConfiguration>,
        private readonly cacheService: ProductCacheService,
        private readonly logger: ProductAggregatorLogger
    ) {}

    async getCategoryMapping(category: string): Promise<Record<string, number> | null> {
        const cacheKey = `product_catalog_mapping:${category}`;

        try {
            const cached = await this.cacheService.get<Record<string, number>>(cacheKey);
            if (cached) {
                this.logger.debug('Retrieved product catalog mapping from cache', { category });
                return cached;
            }

            const mappingConfig = await this.mappingRepository.getConfiguration(category);
            if (!mappingConfig) {
                this.logger.warn('Product catalog mapping not found', { category });
                return null;
            }

            await this.cacheService.set(cacheKey, mappingConfig.mappings, 3600); // 1 hour TTL
            this.logger.debug('Retrieved product catalog mapping from repository', { category });
            return mappingConfig.mappings;
        } catch (error) {
            this.logger.error('Failed to get product catalog mapping', error as Error, { category });
            throw error;
        }
    }

    async getAllCategoryMappings(): Promise<Record<string, Record<string, number>>> {
        const cacheKey = 'product_catalog_mappings:all';

        try {
            const cached = await this.cacheService.get<Record<string, Record<string, number>>>(cacheKey);
            if (cached) {
                this.logger.debug('Retrieved all product catalog mappings from cache');
                return cached;
            }

            const allMappingConfigs = await this.mappingRepository.getAllConfigurations();
            const result: Record<string, Record<string, number>> = {};

            for (const [key, mappingConfig] of Object.entries(allMappingConfigs)) {
                result[key] = mappingConfig.mappings;
            }

            await this.cacheService.set(cacheKey, result, 1800); // 30 minutes TTL
            this.logger.debug('Retrieved all product catalog mappings from repository');
            return result;
        } catch (error) {
            this.logger.error('Failed to get all product catalog mappings', error as Error);
            throw error;
        }
    }

    async setCategoryMapping(category: string, mappings: Record<string, number>): Promise<void> {
        try {
            const mappingConfig: ProductMappingConfiguration = {
                category,
                mappings,
                version: '1.0',
                lastUpdated: new Date()
            };

            await this.mappingRepository.setConfiguration(category, mappingConfig);
            await this.invalidateCategoryCache(category);

            this.logger.info('Product catalog mapping updated', {
                category,
                count: Object.keys(mappings).length
            });
        } catch (error) {
            this.logger.error('Failed to set product catalog mapping', error as Error, { category });
            throw error;
        }
    }

    async invalidateCategoryCache(category?: string): Promise<void> {
        try {
            if (category) {
                await this.cacheService.del(`product_catalog_mapping:${category}`);
                this.logger.debug('Invalidated cache for product catalog category', { category });
            } else {
                await this.cacheService.del('product_catalog_mappings:all');
                this.logger.debug('Invalidated all product catalog mappings cache');
            }
        } catch (error) {
            this.logger.error('Failed to invalidate product catalog cache', error as Error, { category });
        }
    }

    async validateMappingConfiguration(mappingConfig: ProductMappingConfiguration): Promise<boolean> {
        try {
            if (!mappingConfig.category || !mappingConfig.mappings) {
                return false;
            }

            for (const [key, value] of Object.entries(mappingConfig.mappings)) {
                if (typeof key !== 'string' || typeof value !== 'number') {
                    return false;
                }
            }

            return true;
        } catch (error) {
            this.logger.error('Failed to validate product catalog mapping configuration', error as Error);
            return false;
        }
    }

    async getCatalogMappingStatistics(): Promise<{
        totalCategories: number;
        totalMappings: number;
        lastUpdated: Date | null;
    }> {
        try {
            const allMappings = await this.getAllCategoryMappings();
            const totalCategories = Object.keys(allMappings).length;
            const totalMappings = Object.values(allMappings)
                .reduce((sum, mappings) => sum + Object.keys(mappings).length, 0);

            return {
                totalCategories,
                totalMappings,
                lastUpdated: new Date()
            };
        } catch (error) {
            this.logger.error('Failed to get product catalog mapping statistics', error as Error);
            throw error;
        }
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

    async validateMapping(mapping: ProductMappingConfiguration): Promise<boolean> {
        return this.validateMappingConfiguration(mapping);
    }

    async getMappingStats(): Promise<{
        totalCategories: number;
        totalMappings: number;
        lastUpdated: Date | null;
    }> {
        return this.getCatalogMappingStatistics();
    }
}