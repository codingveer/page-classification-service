import { setCache, delCache, getCache } from '../../../utils/helpers/redis/redis.service';
import Logger from '../../../utils/shared/core/Logger';
import { PageTypeItem, GroupedPageTypeData, IndexedPageTypeData, CacheOperationResult, BulkCacheResult } from '../types/PageTypeInterfaces';

/**
 * Handles Redis caching operations for PageType data
 * Manages both grouped and indexed cache entries
 */
export class PageTypeCacheService {
    private static readonly CACHE_PREFIX = 'pageType';
    private static readonly CACHE_TTL = 0; // 0 = No expiration (forever)
    private static readonly CACHE_VERSION = 'v1';

    /**
     * Cache Architecture:
     * - 9 Group Keys: Store all records by type (for bulk operations)
     * - 9 Index Keys: Store records indexed by key (for fast lookups)
     */
    private static readonly CACHE_TYPES = [
        'make', 'part', 'submodel', 'year', 'brand', 'model', 'engine', 'category', 'tlc'
    ];

    /**
     * Store grouped data in Redis cache
     */
    static async setGroupedCache(type: string, data: PageTypeItem[]): Promise<CacheOperationResult> {
        const startTime = Date.now();

        try {
            const cacheKey = `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:group:${type}`;
            await setCache(cacheKey, JSON.stringify(data), false); // false = no TTL (persist forever)

            const duration = Date.now() - startTime;
            Logger.info(`[PageTypeCacheService] Cached ${data.length} ${type} records (grouped) in ${duration}ms`);

            return {
                success: true,
                operation: 'setGroupedCache',
                type,
                recordCount: data.length,
                duration
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            Logger.error(`[PageTypeCacheService] Failed to cache grouped ${type}:`, error);

            return {
                success: false,
                operation: 'setGroupedCache',
                type,
                error: errorMessage,
                duration: Date.now() - startTime
            };
        }
    }

    /**
     * Store indexed data in Redis cache
     */
    static async setIndexedCache(type: string, data: IndexedPageTypeData): Promise<CacheOperationResult> {
        const startTime = Date.now();

        try {
            const cacheKey = `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:index:${type}`;
            await setCache(cacheKey, JSON.stringify(data), false); // false = no TTL (persist forever)

            const recordCount = Object.keys(data).length;
            const duration = Date.now() - startTime;
            Logger.info(`[PageTypeCacheService] Cached ${recordCount} ${type} records (indexed) in ${duration}ms`);

            return {
                success: true,
                operation: 'setIndexedCache',
                type,
                recordCount,
                duration
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            Logger.error(`[PageTypeCacheService] Failed to cache indexed ${type}:`, error);

            return {
                success: false,
                operation: 'setIndexedCache',
                type,
                error: errorMessage,
                duration: Date.now() - startTime
            };
        }
    }

    /**
     * Retrieve grouped data from Redis cache
     */
    static async getGroupedCache(type: string): Promise<PageTypeItem[] | null> {
        try {
            const cacheKey = `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:group:${type}`;
            const cached = await getCache(cacheKey);

            if (cached) {
                const data = JSON.parse(cached);
                Logger.debug(`[PageTypeCacheService] Retrieved ${data.length} ${type} records (grouped) from cache`);
                return data;
            }

            return null;
        } catch (error) {
            Logger.error(`[PageTypeCacheService] Failed to retrieve grouped ${type}:`, error);
            return null;
        }
    }

    /**
     * Retrieve indexed data from Redis cache
     */
    static async getIndexedCache(type: string): Promise<IndexedPageTypeData | null> {
        try {
            const cacheKey = `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:index:${type}`;
            const cached = await getCache(cacheKey);

            if (cached) {
                const data = JSON.parse(cached);
                const recordCount = Object.keys(data).length;
                Logger.debug(`[PageTypeCacheService] Retrieved ${recordCount} ${type} records (indexed) from cache`);
                return data;
            }

            return null;
        } catch (error) {
            Logger.error(`[PageTypeCacheService] Failed to retrieve indexed ${type}:`, error);
            return null;
        }
    }

    /**
     * Bulk cache operation for multiple types
     */
    static async bulkSetCache(operations: Array<{
        type: string;
        groupedData: PageTypeItem[];
        indexedData: IndexedPageTypeData;
    }>): Promise<BulkCacheResult> {
        const startTime = Date.now();
        const successful: CacheOperationResult[] = [];
        const failed: CacheOperationResult[] = [];

        for (const operation of operations) {
            const [groupResult, indexResult] = await Promise.all([
                this.setGroupedCache(operation.type, operation.groupedData),
                this.setIndexedCache(operation.type, operation.indexedData)
            ]);

            if (groupResult.success) {
                successful.push(groupResult);
            } else {
                failed.push(groupResult);
            }

            if (indexResult.success) {
                successful.push(indexResult);
            } else {
                failed.push(indexResult);
            }
        }

        return {
            successful,
            failed,
            totalProcessed: operations.length * 2, // Each operation has 2 cache sets
            totalDuration: Date.now() - startTime
        };
    }

    /**
     * Check if all cache types are populated
     */
    static async isCachePopulated(): Promise<boolean> {
        try {
            // Check metadata cache first
            const metadataExists = await getCache(this.getMetadataCacheKey());
            if (!metadataExists) {
                return false;
            }

            for (const type of this.CACHE_TYPES) {
                const groupKey = `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:group:${type}`;
                const indexKey = `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:index:${type}`;

                const [groupExists, indexExists] = await Promise.all([
                    getCache(groupKey),
                    getCache(indexKey)
                ]);

                if (!groupExists || !indexExists) {
                    return false;
                }
            }
            return true;
        } catch (error) {
            Logger.error('[PageTypeCacheService] Failed to check cache population:', error);
            return false;
        }
    }

    /**
     * Clear all PageType cache entries
     */
    static async clearCache(): Promise<void> {
        try {
            const deletePromises = [];

            // Add metadata key
            deletePromises.push(delCache(this.getMetadataCacheKey()));

            for (const type of this.CACHE_TYPES) {
                const groupKey = `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:group:${type}`;
                const indexKey = `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:index:${type}`;

                deletePromises.push(delCache(groupKey));
                deletePromises.push(delCache(indexKey));
            }

            await Promise.all(deletePromises);
            Logger.info('[PageTypeCacheService] Cleared all PageType cache entries including metadata');
        } catch (error) {
            Logger.error('[PageTypeCacheService] Failed to clear cache:', error);
            throw error;
        }
    }

    /**
     * Get cache statistics
     */
    static async getCacheStats(): Promise<{
        totalKeys: number;
        populatedTypes: string[];
        missingTypes: string[];
    }> {
        const populatedTypes = [];
        const missingTypes = [];
        let totalKeys = 0;

        try {
            for (const type of this.CACHE_TYPES) {
                const groupKey = `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:group:${type}`;
                const indexKey = `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:index:${type}`;

                const [groupExists, indexExists] = await Promise.all([
                    getCache(groupKey),
                    getCache(indexKey)
                ]);

                if (groupExists && indexExists) {
                    populatedTypes.push(type);
                    totalKeys += 2;
                } else {
                    missingTypes.push(type);
                }
            }

            return {
                totalKeys,
                populatedTypes,
                missingTypes
            };
        } catch (error) {
            Logger.error('[PageTypeCacheService] Failed to get cache stats:', error);
            return {
                totalKeys: 0,
                populatedTypes: [],
                missingTypes: [...this.CACHE_TYPES]
            };
        }
    }

    /**
     * Store cache metadata
     */
    static async setMetadata(metadata: {
        totalRecords: number;
        types: string[];
        typeCounts: { [type: string]: number };
        lastUpdated: string;
        memorySizeMB: number;
        loadTimeMs: number;
    }): Promise<CacheOperationResult> {
        const startTime = Date.now();

        try {
            const cacheKey = this.getMetadataCacheKey();
            await setCache(cacheKey, JSON.stringify(metadata), false);

            Logger.info(`[PageTypeCacheService] Cached metadata with ${metadata.totalRecords} total records`);

            return {
                success: true,
                operation: 'setMetadata',
                type: 'metadata',
                recordCount: metadata.totalRecords,
                duration: Date.now() - startTime
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            Logger.error(`[PageTypeCacheService] Failed to cache metadata:`, error);

            return {
                success: false,
                operation: 'setMetadata',
                type: 'metadata',
                error: errorMessage,
                duration: Date.now() - startTime
            };
        }
    }

    /**
     * Get cache metadata
     */
    static async getMetadata(): Promise<{
        totalRecords: number;
        types: string[];
        typeCounts: { [type: string]: number };
        lastUpdated: string;
        memorySizeMB: number;
        loadTimeMs: number;
    } | null> {
        try {
            const cacheKey = this.getMetadataCacheKey();
            const cached = await getCache(cacheKey);

            if (cached) {
                const metadata = JSON.parse(cached);
                Logger.debug(`[PageTypeCacheService] Retrieved metadata for ${metadata.totalRecords} records`);
                return metadata;
            }

            return null;
        } catch (error) {
            Logger.error(`[PageTypeCacheService] Failed to retrieve metadata:`, error);
            return null;
        }
    }

    /**
     * Get cache keys for a specific type
     */
    static getCacheKeys(type: string): { groupKey: string; indexKey: string } {
        return {
            groupKey: `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:group:${type}`,
            indexKey: `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:index:${type}`
        };
    }

    /**
     * Get metadata cache key
     */
    static getMetadataCacheKey(): string {
        return `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:metadata`;
    }

    /**
     * Get all supported cache types
     */
    static getSupportedTypes(): string[] {
        return [...this.CACHE_TYPES];
    }
}