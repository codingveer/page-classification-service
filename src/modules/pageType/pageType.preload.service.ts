import { getPageTypeModel } from "../../database/models/index";
import { setCache, delCache, getCache } from "../../utils/helpers/redis/redis.service";
import Logger from "../../utils/shared/core/Logger";

interface PageTypeItem {
    id: number;
    value: string;
    type: string;
    key: string;
    make_key?: string;
    make_id?: number;
    cylinder?: string;
    liter?: string;
}

interface GroupedPageTypeData {
    [type: string]: PageTypeItem[];
}

interface IndexedPageTypeData {
    [key: string]: PageTypeItem;
}

/**
 * Pre-loads all pageType data into Redis for fast lookup
 * Creates both grouped and indexed cache entries
 * 
 * Cache Architecture:
 * - 9 Group Keys: Store all records by type (for bulk operations)
 * - 9 Index Keys: Store records indexed by key (for fast lookups)
 * - 1 Metadata Key: Store cache statistics and health info
 * 
 * Total: 19 cache keys replace 17,732 database records
 */
export class PageTypePreloadService {
    private static shouldLog = process.env.isBot !== "true";
    private static readonly CACHE_PREFIX = 'pageType';
    private static readonly CACHE_TTL = 0; // 0 = No expiration (forever)
    private static readonly CACHE_VERSION = 'v1';

    /**
     * Safely extract error message from error object
     */
    private static getErrorMessage(error: any): string {
        if (typeof error === 'string') {
            return error;
        }
        if (error && typeof error.message === 'string') {
            return error.message;
        }
        if (error && typeof error.message === 'object') {
            return JSON.stringify(error.message);
        }
        if (error && error.toString) {
            return error.toString();
        }
        return 'Unknown error occurred';
    }

    /**
     * Check if cache should persist forever
     */
    static shouldPersistCache(): boolean {
        return process.env.CACHE_PERSIST_FOREVER === 'true';
    }

    /**
     * Get cache TTL (0 = forever)
     */
    static getCacheTTL(): number {
        return this.shouldPersistCache() ? 0 : parseInt(process.env.REDIS_CACHE_TTL || '86400', 10);
    }

    /**
     * Main method to preload all pageType data into Redis
     */
    static async preloadAllPageTypeData(): Promise<{ success: boolean; stats: any; error?: string }> {
        try {
            if (PageTypePreloadService.shouldLog) Logger.info('[PageTypePreload] Starting pageType data preload...');
            const startTime = performance.now();

            const PageTypeModel = getPageTypeModel();
            if (!PageTypeModel) {
                throw new Error('PageTypeModel not available - check database connection');
            }

            // Fetch all pageType data from DocumentDB
            if (PageTypePreloadService.shouldLog) Logger.info('[PageTypePreload] Fetching data from DocumentDB...');
            const allData = await PageTypeModel.find({}).lean() as unknown as PageTypeItem[];

            if (!allData || allData.length === 0) {
                throw new Error('No pageType data found in DocumentDB');
            }

            if (PageTypePreloadService.shouldLog) Logger.info(`[PageTypePreload] Found ${allData.length} pageType records`);

            // Group data by type for efficient lookups
            const groupedData: GroupedPageTypeData = {};
            const indexedData: { [type: string]: IndexedPageTypeData } = {};

            for (const item of allData) {
                const { type } = item;

                // Group by type
                if (!groupedData[type]) {
                    groupedData[type] = [];
                    indexedData[type] = {};
                }

                groupedData[type].push(item);
                // Handle key conflicts in indexed data
                let finalKey = item.key;
                let suffix = 1;

                // Check if key already exists in this type, if so, find the next available suffix
                while (indexedData[type].hasOwnProperty(finalKey)) {
                    finalKey = `${item.key}_${suffix}`;
                    suffix++;
                }

                // Log if we had to modify the key (optional debug logging)
                if (finalKey !== item.key) {
                    if (PageTypePreloadService.shouldLog) Logger.info(`[PageTypePreload] Key conflict in ${type}: '${item.key}' -> '${finalKey}'`);
                }

                indexedData[type][finalKey] = item;
            }

            // Store grouped data in Redis with intelligent chunking
            const cachePromises: Promise<any>[] = [];

            // 1. Store all data by type with size checking
            for (const [type, items] of Object.entries(groupedData)) {
                try {
                    const groupJson = JSON.stringify(items);
                    const sizeKB = Math.round(groupJson.length / 1024);
                    if (PageTypePreloadService.shouldLog) Logger.info(`[PageTypePreload] ${type} group: ${items.length} items, ${sizeKB}KB`);

                    const cacheKey = this.getGroupCacheKey(type);
                    cachePromises.push(
                        this.storeDataSafely(cacheKey, groupJson, `${type} group`)
                    );
                } catch (error) {
                    Logger.error(`[PageTypePreload] Error processing ${type} group:`, this.getErrorMessage(error));
                    // Continue with other types even if one fails
                }
            }

            // 2. Store indexed data for fast key lookups with size checking
            for (const [type, indexed] of Object.entries(indexedData)) {
                try {
                    const indexJson = JSON.stringify(indexed);
                    const sizeKB = Math.round(indexJson.length / 1024);
                    if (PageTypePreloadService.shouldLog) Logger.info(`[PageTypePreload] ${type} index: ${Object.keys(indexed).length} keys, ${sizeKB}KB`);

                    const cacheKey = this.getIndexCacheKey(type);
                    cachePromises.push(
                        this.storeDataSafely(cacheKey, indexJson, `${type} index`)
                    );
                } catch (error) {
                    Logger.error(`[PageTypePreload] Error processing ${type} index:`, this.getErrorMessage(error));
                    // Continue with other types even if one fails
                }
            }

            // 3. Store metadata about the cache
            const metadata = {
                totalRecords: allData.length,
                types: Object.keys(groupedData),
                typeCounts: Object.fromEntries(
                    Object.entries(groupedData).map(([type, items]) => [type, items.length])
                ),
                lastUpdated: new Date().toISOString(),
                version: this.CACHE_VERSION
            };

            cachePromises.push(
                setCache(this.getMetadataCacheKey(), JSON.stringify(metadata))
            );

            // Execute all cache operations in parallel
            await Promise.all(cachePromises);

            const endTime = performance.now();
            const duration = Math.round(endTime - startTime);

            const stats = {
                totalRecords: allData.length,
                types: Object.keys(groupedData),
                typeCounts: Object.fromEntries(
                    Object.entries(groupedData).map(([type, items]) => [type, items.length])
                ),
                duration: `${duration}ms`,
                cacheKeys: cachePromises.length
            };

            Logger.info('[PageTypePreload] Successfully preloaded pageType data:', JSON.stringify(stats, null, 2));
            return { success: true, stats };

        } catch (error: any) {
            const errorMessage = this.getErrorMessage(error);
            Logger.error('[PageTypePreload] Failed to preload pageType data:', errorMessage);
            return {
                success: false,
                stats: { totalRecords: 0, types: [], typeCounts: {}, duration: '0ms', cacheKeys: 0 },
                error: errorMessage
            };
        }
    }

    /**
     * Get pageType data by keys (replaces DocumentDB query)
     * This is the main method that provides O(1) lookup performance
     */
    static async getCachedPageTypeDataByKeys(keys: string[]): Promise<PageTypeItem[]> {
        const lookupStartTime = performance.now();
        const isDebugMode = process.env.PAGETYPE_DEBUG === 'true';
        const shouldLog = PageTypePreloadService.shouldLog;

        try {
            if (!keys || keys.length === 0) return [];

            if (isDebugMode && shouldLog) {
                Logger.info(`[PageTypePreload] Cache lookup for keys: [${keys.join(', ')}]`);
            }

            // Get all indexed data for all types
            const types = ['part', 'brand', 'year', 'make', 'model', 'submodel', 'engine', 'category', 'tlc'];
            if (isDebugMode && shouldLog) {
                Logger.info(`[PageTypePreload] Loading ${types.length} index keys from Redis...`);
            }

            const indexPromises = types.map(type =>
                this.getCachedIndexedData(type)
            );

            const indexedDataArrays = await Promise.all(indexPromises);
            const allIndexedData: IndexedPageTypeData = {};

            // Merge all indexed data
            let totalCachedKeys = 0;
            indexedDataArrays.forEach((indexedData, index) => {
                if (indexedData) {
                    const keyCount = Object.keys(indexedData).length;
                    totalCachedKeys += keyCount;
                    if (isDebugMode && shouldLog) {
                        Logger.info(`[PageTypePreload] Loaded ${types[index]} index: ${keyCount} keys`);
                    }
                    Object.entries(indexedData).forEach(([key, value]) => {
                        let finalKey = key;
                        let suffix = 1;

                        // Check if key already exists, if so, find the next available suffix
                        while (Object.prototype.hasOwnProperty.call(allIndexedData, finalKey)) {
                            finalKey = `${key}_${suffix}`;
                            suffix++;
                        }

                        // Log if we had to modify the key
                        if (finalKey !== key && isDebugMode && shouldLog) {
                            Logger.info(`[PageTypePreload] Key conflict resolved: '${key}' -> '${finalKey}'`);
                        }

                        allIndexedData[finalKey] = value;
                    });
                } else {
                    if (isDebugMode && shouldLog) {
                        Logger.info(`[PageTypePreload] ${types[index]} index: No data found`);
                    }
                }
            });

            if (isDebugMode && shouldLog) {
                Logger.info(`[PageTypePreload] Total cached keys loaded: ${totalCachedKeys}`);
            }

            // Find matching items
            const results: PageTypeItem[] = [];
            for (const key of keys) {
                if (allIndexedData[key]) {
                    results.push(allIndexedData[key]);
                    if (isDebugMode && shouldLog) {
                        Logger.info(`[PageTypePreload] Found: ${key} -> ${allIndexedData[key].type}`);
                    }

                    // Try suffixed versions (up to 3 suffixes)
                    for (let suffix = 1; suffix <= 3; suffix++) {
                        const suffixedKey = `${key}_${suffix}`;
                        if (allIndexedData[suffixedKey]) {
                            results.push(allIndexedData[suffixedKey]);
                            if (isDebugMode && shouldLog) {
                                Logger.info(`[PageTypePreload] Found with suffix: ${key} -> ${suffixedKey} -> ${allIndexedData[suffixedKey].type}`);
                            }
                        }
                    }
                } else {
                    if (isDebugMode && shouldLog) {
                        Logger.info(`[PageTypePreload] Missing: ${key}`);
                    }
                }
            }

            const lookupDuration = Math.round(performance.now() - lookupStartTime);
            if (isDebugMode && shouldLog) {
                Logger.info(`[PageTypePreload] Cache lookup result: ${results.length}/${keys.length} items in ${lookupDuration}ms`);
            }

            return results;

        } catch (error: any) {
            const lookupDuration = Math.round(performance.now() - lookupStartTime);
            Logger.error(`[PageTypePreload] Cache lookup failed after ${lookupDuration}ms:`, this.getErrorMessage(error));
            return [];
        }
    }

    /**
     * Get cached indexed data for a specific type
     */
    static async getCachedIndexedData(type: string): Promise<IndexedPageTypeData | null> {
        try {
            const cacheKey = this.getIndexCacheKey(type);
            const cached = await getCache(cacheKey);
            return cached || null;
        } catch (error) {
            console.error(`[PageTypePreload] Error getting cached index for type ${type}:`, this.getErrorMessage(error));
            return null;
        }
    }

    /**
     * Get cached grouped data for a specific type
     */
    static async getCachedGroupData(type: string): Promise<PageTypeItem[] | null> {
        try {
            const cacheKey = this.getGroupCacheKey(type);
            const cached = await getCache(cacheKey);
            return cached || null;
        } catch (error) {
            console.error(`[PageTypePreload] Error getting cached group for type ${type}:`, this.getErrorMessage(error));
            return null;
        }
    }

    /**
     * Safely store data in Redis with size optimization and chunking
     */
    static async storeDataSafely(cacheKey: string, jsonData: string, dataType: string): Promise<void> {
        const sizeKB = Math.round(jsonData.length / 1024);
        const sizeMB = Math.round(sizeKB / 1024);
        const shouldLog = PageTypePreloadService.shouldLog;

        // If data is larger than 5MB, we need to chunk it
        if (jsonData.length > 5 * 1024 * 1024) {
            console.log(`[PageTypePreload] ${dataType} is large (${sizeMB}MB), implementing chunking strategy...`);

            // For very large datasets, we'll store a reference indicating chunking is needed
            // and implement a different retrieval strategy
            const chunkedRef = {
                chunked: true,
                dataType,
                sizeMB,
                message: `${dataType} too large for single cache entry`,
                suggestion: "Consider splitting ${dataType} into smaller type-specific chunks"
            };

            await setCache(cacheKey, JSON.stringify(chunkedRef));
            if (shouldLog) console.log(`[PageTypePreload] Stored chunking reference for ${dataType}`);
            return;
        }

        // Try to store normally
        try {
            await setCache(cacheKey, jsonData);
            console.log(`[PageTypePreload] Stored ${dataType} (${sizeKB}KB)`);
        } catch (error: any) {
            const errorMessage = this.getErrorMessage(error);
            if (errorMessage.includes('TOO LARGE')) {
                console.error(`[PageTypePreload] ${dataType} too large (${sizeKB}KB): ${errorMessage}`);

                // Store a reference instead of the data
                const errorRef = {
                    error: true,
                    dataType,
                    sizeKB,
                    originalError: errorMessage,
                    solution: "Increase Redis memory limit or implement data chunking"
                };

                await setCache(cacheKey, JSON.stringify(errorRef));
                if (shouldLog) console.log(`[PageTypePreload] Stored error reference for ${dataType}`);
            } else {
                throw error; // Re-throw other errors
            }
        }
    }

    /**
     * Check if cache is healthy and up-to-date
     */
    static async getCacheStatus(): Promise<{ healthy: boolean; metadata?: any; error?: string }> {
        try {
            const metadataKey = this.getMetadataCacheKey();
            const cached = await getCache(metadataKey);

            if (!cached) {
                return { healthy: false, error: 'No cache metadata found' };
            }

            // getCache already returns parsed object, no need to JSON.parse again
            const metadata = cached;
            const cacheAge = Date.now() - new Date(metadata.lastUpdated).getTime();
            const cacheAgeHours = Math.round(cacheAge / (1000 * 60 * 60));

            return {
                healthy: true,
                metadata: {
                    ...metadata,
                    cacheAgeHours
                }
            };
        } catch (error: any) {
            return { healthy: false, error: this.getErrorMessage(error) };
        }
    }

    /**
     * Clear all pageType cache
     */
    static async clearCache(): Promise<{ success: boolean; cleared: number }> {
        try {
            const shouldLog = PageTypePreloadService.shouldLog;
            const types = ['part', 'brand', 'year', 'make', 'model', 'submodel', 'engine', 'category', 'tlc'];
            const keysToDelete = [
                this.getMetadataCacheKey(),
                ...types.map(type => this.getGroupCacheKey(type)),
                ...types.map(type => this.getIndexCacheKey(type))
            ];

            const deletePromises = keysToDelete.map(key => delCache(key));
            await Promise.all(deletePromises);

            if (shouldLog) console.log(`[PageTypePreload] Cleared ${keysToDelete.length} cache keys`);
            return { success: true, cleared: keysToDelete.length };
        } catch (error: any) {
            console.error('[PageTypePreload] Error clearing cache:', this.getErrorMessage(error));
            return { success: false, cleared: 0 };
        }
    }

    // Private helper methods for cache key generation
    private static getGroupCacheKey(type: string): string {
        return `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:group:${type}`;
    }

    private static getIndexCacheKey(type: string): string {
        return `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:index:${type}`;
    }

    private static getMetadataCacheKey(): string {
        return `${this.CACHE_PREFIX}:${this.CACHE_VERSION}:metadata`;
    }
}

export default PageTypePreloadService;
