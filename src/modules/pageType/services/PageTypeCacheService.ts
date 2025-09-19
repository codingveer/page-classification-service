import { ProductCacheService, ProductAggregatorLogger } from '../../../domain/contracts/ServiceContracts';

/**
 * Specialized cache service for PageType data
 * Handles Redis operations with optimized patterns for PageType entities
 */
export class PageTypeCacheService {
    private readonly CACHE_PREFIX = 'pageType';
    private readonly CACHE_VERSION = 'v1';
    private readonly CACHE_TTL = 0; // No expiration for pageType data

    constructor(
        private cacheService: ProductCacheService,
        private logger: ProductAggregatorLogger
    ) {}

    /**
     * Store grouped PageType data by type
     */
    async setGroupedData(type: string, data: PageTypeItem[]): Promise<void> {
        const key = this.getGroupKey(type);

        try {
            await this.cacheService.set(key, data, this.CACHE_TTL);

            this.logger.debug('PageType grouped data cached', {
                type,
                count: data.length,
                key
            });
        } catch (error) {
            this.logger.error('Failed to cache PageType grouped data', {
                type,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
    }

    /**
     * Store indexed PageType data by type
     */
    async setIndexedData(type: string, data: IndexedPageTypeData): Promise<void> {
        const key = this.getIndexKey(type);

        try {
            await this.cacheService.set(key, data, this.CACHE_TTL);

            this.logger.debug('PageType indexed data cached', {
                type,
                count: Object.keys(data).length,
                key
            });
        } catch (error) {
            this.logger.error('Failed to cache PageType indexed data', {
                type,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
    }

    /**
     * Get grouped PageType data by type
     */
    async getGroupedData(type: string): Promise<PageTypeItem[] | null> {
        const key = this.getGroupKey(type);

        try {
            const data = await this.cacheService.get<PageTypeItem[]>(key);

            if (data) {
                this.logger.debug('PageType grouped data retrieved', {
                    type,
                    count: data.length
                });
            }

            return data;
        } catch (error) {
            this.logger.error('Failed to get PageType grouped data', {
                type,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            return null;
        }
    }

    /**
     * Get indexed PageType data by type
     */
    async getIndexedData(type: string): Promise<IndexedPageTypeData | null> {
        const key = this.getIndexKey(type);

        try {
            const data = await this.cacheService.get<IndexedPageTypeData>(key);

            if (data) {
                this.logger.debug('PageType indexed data retrieved', {
                    type,
                    count: Object.keys(data).length
                });
            }

            return data;
        } catch (error) {
            this.logger.error('Failed to get PageType indexed data', {
                type,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            return null;
        }
    }

    /**
     * Store cache metadata
     */
    async setMetadata(metadata: CacheMetadata): Promise<void> {
        const key = this.getMetadataKey();

        try {
            await this.cacheService.set(key, metadata, this.CACHE_TTL);

            this.logger.info('PageType cache metadata stored', metadata);
        } catch (error) {
            this.logger.error('Failed to store PageType cache metadata', {
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
    }

    /**
     * Get cache metadata
     */
    async getMetadata(): Promise<CacheMetadata | null> {
        const key = this.getMetadataKey();

        try {
            return await this.cacheService.get<CacheMetadata>(key);
        } catch (error) {
            this.logger.error('Failed to get PageType cache metadata', {
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            return null;
        }
    }

    /**
     * Clear all PageType cache data
     */
    async clearAll(): Promise<void> {
        try {
            // Get all possible type keys
            const types = [
                'make', 'model', 'year', 'engine', 'part',
                'makemodel', 'makepart', 'makemodelpart',
                'makemodelyear'
            ];

            const deletePromises = [];

            // Delete all group and index keys
            for (const type of types) {
                deletePromises.push(
                    this.cacheService.delete(this.getGroupKey(type)),
                    this.cacheService.delete(this.getIndexKey(type))
                );
            }

            // Delete metadata
            deletePromises.push(this.cacheService.delete(this.getMetadataKey()));

            await Promise.allSettled(deletePromises);

            this.logger.info('PageType cache cleared successfully');
        } catch (error) {
            this.logger.error('Failed to clear PageType cache', { error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    /**
     * Check if cache exists for a specific type
     */
    async existsForType(type: string): Promise<boolean> {
        try {
            const groupExists = await this.cacheService.exists(this.getGroupKey(type));
            const indexExists = await this.cacheService.exists(this.getIndexKey(type));

            return groupExists && indexExists;
        } catch (error) {
            this.logger.error('Failed to check PageType cache existence', {
                type,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            return false;
        }
    }

    /**
     * Get cache statistics
     */
    async getStats(): Promise<PageTypeCacheStats> {
        try {
            const metadata = await this.getMetadata();
            const cacheStats = await this.cacheService.getStats();

            return {
                metadata: metadata || {
                    version: this.CACHE_VERSION,
                    populatedAt: new Date(),
                    totalRecords: 0,
                    totalCacheKeys: 0,
                    memorySizeMB: 0
                },
                redisStats: cacheStats,
                isHealthy: metadata !== null
            };
        } catch (error) {
            this.logger.error('Failed to get PageType cache stats', { error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    /**
     * Warm up cache with batch operations
     */
    async warmUp(data: GroupedPageTypeData): Promise<void> {
        this.logger.info('Starting PageType cache warm-up');

        const operations = [];

        // Prepare batch operations for grouped data
        for (const [type, items] of Object.entries(data)) {
            operations.push(this.setGroupedData(type, items));

            // Create indexed version
            const indexed: IndexedPageTypeData = {};
            items.forEach(item => {
                indexed[item.key] = item;
            });

            operations.push(this.setIndexedData(type, indexed));
        }

        // Execute all operations in parallel
        await Promise.allSettled(operations);

        // Store metadata
        const metadata: CacheMetadata = {
            version: this.CACHE_VERSION,
            populatedAt: new Date(),
            totalRecords: Object.values(data).reduce((sum, items) => sum + items.length, 0),
            totalCacheKeys: Object.keys(data).length * 2 + 1, // 2 keys per type + metadata
            memorySizeMB: this.estimateMemoryUsage(data)
        };

        await this.setMetadata(metadata);

        this.logger.info('PageType cache warm-up completed', metadata);
    }

    /**
     * Private helper methods
     */
    private getGroupKey(type: string): string {
        return `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:group:${type}`;
    }

    private getIndexKey(type: string): string {
        return `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:index:${type}`;
    }

    private getMetadataKey(): string {
        return `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:metadata`;
    }

    private estimateMemoryUsage(data: GroupedPageTypeData): number {
        // Rough estimation: JSON.stringify and divide by 1MB
        try {
            const jsonString = JSON.stringify(data);
            return Math.round(jsonString.length / (1024 * 1024) * 100) / 100; // Round to 2 decimals
        } catch {
            return 0;
        }
    }
}

/**
 * Type definitions for PageType cache
 */
export interface PageTypeItem {
    id: number;
    value: string;
    type: string;
    key: string;
    make_key?: string;
    make_id?: number;
    cylinder?: string;
    liter?: string;
}

export interface GroupedPageTypeData {
    [type: string]: PageTypeItem[];
}

export interface IndexedPageTypeData {
    [key: string]: PageTypeItem;
}

export interface CacheMetadata {
    version: string;
    populatedAt: Date;
    totalRecords: number;
    totalCacheKeys: number;
    memorySizeMB: number;
}

export interface PageTypeCacheStats {
    metadata: CacheMetadata;
    redisStats: any;
    isHealthy: boolean;
}