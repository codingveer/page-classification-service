import { ProductMapping } from '../../domain/entities/Product';
import { CacheService, LoggerService } from '../../domain/interfaces/Service';
import { ConfigurationRepository } from '../../domain/interfaces/Repository';

export class ProductMappingService {
    constructor(
        private configRepository: ConfigurationRepository<ProductMapping>,
        private cacheService: CacheService,
        private logger: LoggerService
    ) {}

    async getMapping(category: string): Promise<Record<string, number> | null> {
        const cacheKey = `product_mapping:${category}`;

        try {
            const cached = await this.cacheService.get<Record<string, number>>(cacheKey);
            if (cached) {
                this.logger.debug('Retrieved product mapping from cache', { category });
                return cached;
            }

            const mapping = await this.configRepository.getConfiguration(category);
            if (!mapping) {
                this.logger.warn('Product mapping not found', { category });
                return null;
            }

            await this.cacheService.set(cacheKey, mapping.mappings, 3600); // 1 hour TTL
            this.logger.debug('Retrieved product mapping from database', { category });
            return mapping.mappings;
        } catch (error) {
            this.logger.error('Failed to get product mapping', error as Error, { category });
            throw error;
        }
    }

    async getAllMappings(): Promise<Record<string, Record<string, number>>> {
        const cacheKey = 'product_mappings:all';

        try {
            const cached = await this.cacheService.get<Record<string, Record<string, number>>>(cacheKey);
            if (cached) {
                this.logger.debug('Retrieved all product mappings from cache');
                return cached;
            }

            const allMappings = await this.configRepository.getAllConfigurations();
            const result: Record<string, Record<string, number>> = {};

            for (const [key, mapping] of Object.entries(allMappings)) {
                result[key] = mapping.mappings;
            }

            await this.cacheService.set(cacheKey, result, 1800); // 30 minutes TTL
            this.logger.debug('Retrieved all product mappings from database');
            return result;
        } catch (error) {
            this.logger.error('Failed to get all product mappings', error as Error);
            throw error;
        }
    }

    async setMapping(category: string, mappings: Record<string, number>): Promise<void> {
        try {
            const mapping: ProductMapping = {
                category,
                mappings,
                version: '1.0',
                lastUpdated: new Date()
            };

            await this.configRepository.setConfiguration(category, mapping);
            await this.invalidateCache(category);

            this.logger.info('Product mapping updated', { category, count: Object.keys(mappings).length });
        } catch (error) {
            this.logger.error('Failed to set product mapping', error as Error, { category });
            throw error;
        }
    }

    async invalidateCache(category?: string): Promise<void> {
        try {
            if (category) {
                await this.cacheService.del(`product_mapping:${category}`);
                this.logger.debug('Invalidated cache for category', { category });
            } else {
                await this.cacheService.del('product_mappings:all');
                this.logger.debug('Invalidated all mappings cache');
            }
        } catch (error) {
            this.logger.error('Failed to invalidate cache', error as Error, { category });
        }
    }

    async validateMapping(mapping: ProductMapping): Promise<boolean> {
        try {
            if (!mapping.category || !mapping.mappings) {
                return false;
            }

            for (const [key, value] of Object.entries(mapping.mappings)) {
                if (typeof key !== 'string' || typeof value !== 'number') {
                    return false;
                }
            }

            return true;
        } catch (error) {
            this.logger.error('Failed to validate mapping', error as Error);
            return false;
        }
    }

    async getMappingStats(): Promise<{
        totalCategories: number;
        totalMappings: number;
        lastUpdated: Date | null;
    }> {
        try {
            const allMappings = await this.getAllMappings();
            const totalCategories = Object.keys(allMappings).length;
            const totalMappings = Object.values(allMappings)
                .reduce((sum, mappings) => sum + Object.keys(mappings).length, 0);

            return {
                totalCategories,
                totalMappings,
                lastUpdated: new Date()
            };
        } catch (error) {
            this.logger.error('Failed to get mapping stats', error as Error);
            throw error;
        }
    }
}