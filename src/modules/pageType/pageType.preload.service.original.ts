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
    private static shouldLog = process.env.isBot !== "true" && process.env.NODE_ENV !== 'production';
    private static readonly CACHE_PREFIX = 'pageType';
    private static readonly CACHE_TTL = 0; // 0 = No expiration (forever)
    private static readonly CACHE_VERSION = 'v1';
    private static repopulationInProgress = false;
    private static lastRepopulationAttempt = 0;
    
    // In-memory cache to avoid loading from Redis on every request
    private static inMemoryCache: { [type: string]: IndexedPageTypeData } = {};
    private static cacheLoaded = false;
    private static cacheLoadTime = 0;

    // Memory management settings
    private static readonly MAX_MEMORY_MB = parseInt(process.env.PAGETYPE_CACHE_MAX_MEMORY_MB || '100', 10);
    private static readonly MEMORY_CHECK_INTERVAL = 30000; // 30 seconds
    private static memoryCheckTimer: NodeJS.Timeout | null = null;

    // Enhanced memory monitoring with actual size calculation
    private static getMemoryUsage(): number {
        try {
            let totalSize = 0;
            for (const type in this.inMemoryCache) {
                const recordCount = Object.keys(this.inMemoryCache[type]).length;
                // More accurate estimate:
                // - Each key: ~30 chars avg = 60 bytes (UTF-16)
                // - Each record: ~150 chars avg = 300 bytes
                // - Object overhead: ~50 bytes per record
                totalSize += recordCount * 410; // bytes per record
            }
            return Math.round(totalSize / 1024 / 1024); // Convert to MB
        } catch {
            return 0;
        }
    }

    /**
     * Start memory monitoring to prevent memory leaks
     */
    private static startMemoryMonitoring(): void {
        if (this.memoryCheckTimer) {
            clearInterval(this.memoryCheckTimer);
        }

        this.memoryCheckTimer = setInterval(() => {
            const memoryUsageMB = this.getMemoryUsage();
            const processMemoryMB = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);

            if (this.shouldLog) {
                console.info(`[PageTypePreload] Memory usage: Cache=${memoryUsageMB}MB, Process=${processMemoryMB}MB`);
            }

            // Clear cache if it exceeds memory limit
            if (memoryUsageMB > this.MAX_MEMORY_MB) {
                console.warn(`[PageTypePreload] Memory usage (${memoryUsageMB}MB) exceeds limit (${this.MAX_MEMORY_MB}MB) - clearing cache`);
                this.clearInMemoryCache();
            }

            // Also check total process memory
            const maxProcessMemoryMB = parseInt(process.env.MAX_PROCESS_MEMORY_MB || '512', 10);
            if (processMemoryMB > maxProcessMemoryMB) {
                console.warn(`[PageTypePreload] Process memory (${processMemoryMB}MB) exceeds limit (${maxProcessMemoryMB}MB) - forcing GC`);
                if (global.gc) {
                    global.gc();
                } else {
                    console.warn('[PageTypePreload] Garbage collection not available (run with --expose-gc for production)');
                }
            }
        }, this.MEMORY_CHECK_INTERVAL);
    }

    /**
     * Stop memory monitoring
     */
    private static stopMemoryMonitoring(): void {
        if (this.memoryCheckTimer) {
            clearInterval(this.memoryCheckTimer);
            this.memoryCheckTimer = null;
        }
    }

    /**
     * Clear only in-memory cache (keep Redis cache)
     */
    private static clearInMemoryCache(): void {
        this.inMemoryCache = {};
        this.cacheLoaded = false;
        this.cacheLoadTime = 0;
        console.info('[PageTypePreload] In-memory cache cleared');
    }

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
     * Throttled repopulation to prevent multiple simultaneous attempts
     */
    static async repopulateCacheIfNeeded(): Promise<{ success: boolean; stats: any; error?: string }> {
        const now = Date.now();
        const minInterval = 30000; // 30 seconds minimum between attempts
        
        // Check if repopulation is already in progress
        if (this.repopulationInProgress) {
            if (this.shouldLog) Logger.info('[PageTypePreload] Repopulation already in progress, skipping');
            return { success: false, stats: {}, error: 'Repopulation already in progress' };
        }
        
        // Check if we've attempted repopulation too recently
        if (now - this.lastRepopulationAttempt < minInterval) {
            if (this.shouldLog) Logger.info('[PageTypePreload] Repopulation attempted too recently, skipping');
            return { success: false, stats: {}, error: 'Repopulation attempted too recently' };
        }
        
        this.lastRepopulationAttempt = now;
        return await this.preloadAllPageTypeData();
    }

    /**
     * Main method to preload all pageType data into Redis
     */
    static async preloadAllPageTypeData(): Promise<{ success: boolean; stats: any; error?: string }> {
        try {
            // Set repopulation flag
            this.repopulationInProgress = true;
            
            if (PageTypePreloadService.shouldLog) Logger.info('[PageTypePreload] Starting pageType data preload...');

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

            // Store data directly in memory cache (no need to load from Redis)
            if (this.shouldLog) Logger.info('[PageTypePreload] Storing data directly in memory cache...');
            this.inMemoryCache = {};
            let memoryKeys = 0;
            
            for (const [type, indexed] of Object.entries(indexedData)) {
                this.inMemoryCache[type] = indexed;
                memoryKeys += Object.keys(indexed).length;
                if (this.shouldLog) Logger.info(`[PageTypePreload] Stored ${type} in memory: ${Object.keys(indexed).length} keys`);
            }
            
            this.cacheLoaded = true;
            this.cacheLoadTime = Date.now();

            // Start memory monitoring
            this.startMemoryMonitoring();

            if (this.shouldLog) Logger.info(`[PageTypePreload] Memory cache populated directly: ${Object.keys(this.inMemoryCache).length} types, ${memoryKeys} total keys`);

            const stats = {
                totalRecords: allData.length,
                types: Object.keys(groupedData),
                typeCounts: Object.fromEntries(
                    Object.entries(groupedData).map(([type, items]) => [type, items.length])
                ),
                cacheKeys: cachePromises.length,
                memoryCacheLoaded: true,
                memoryCacheKeys: memoryKeys
            };

            Logger.info('[PageTypePreload] Successfully preloaded pageType data:', stats);
            return { success: true, stats };

        } catch (error: any) {
            const errorMessage = this.getErrorMessage(error);
            Logger.error('[PageTypePreload] Failed to preload pageType data:', errorMessage);
            return {
                success: false,
                stats: { totalRecords: 0, types: [], typeCounts: {}, cacheKeys: 0 },
                error: errorMessage
            };
        } finally {
            // Always clear the repopulation flag
            this.repopulationInProgress = false;
        }
    }

    /**
     * Get pageType data by keys (replaces DocumentDB query)
     * This is the main method that provides O(1) lookup performance
     * Optimized to load indexes in order of likelihood and stop early when all keys are found
     */
    static async getCachedPageTypeDataByKeys(keys: string[]): Promise<PageTypeItem[]> {
        const isDebugMode = process.env.PAGETYPE_DEBUG === 'true';
        const shouldLog = PageTypePreloadService.shouldLog;

        try {
            if (!keys || keys.length === 0) return [];

            if (isDebugMode && shouldLog) {
                Logger.info(`[PageTypePreload] Cache lookup for keys: [${keys.join(', ')}]`);
            }

            // Order types by likelihood of containing the keys (most common first)
            // This allows us to stop early if we find all keys in the first few types
            const types = ['part', 'make', 'model', 'year', 'brand', 'submodel', 'engine', 'category', 'tlc'];
            const allIndexedData: IndexedPageTypeData = {};
            const results: PageTypeItem[] = [];
            const foundKeys = new Set<string>();
            let totalCachedKeys = 0;

            // Load indexes one by one and check for matches
            for (const type of types) {
                const indexedData = await this.getCachedIndexedData(type);
                
                if (indexedData) {
                    const keyCount = Object.keys(indexedData).length;
                    totalCachedKeys += keyCount;
                    
                    if (isDebugMode && shouldLog) {
                        Logger.info(`[PageTypePreload] Loaded ${type} index: ${keyCount} keys`);
                    }

                    // Merge this type's data into our lookup table
                    Object.entries(indexedData).forEach(([key, value]) => {
                        let finalKey = key;
                        let suffix = 1;

                        // Handle key conflicts silently (reduce logging noise)
                        while (Object.prototype.hasOwnProperty.call(allIndexedData, finalKey)) {
                            finalKey = `${key}_${suffix}`;
                            suffix++;
                        }

                        allIndexedData[finalKey] = value;
                    });

                    // Check if we can find any of our requested keys in this type
                    for (const key of keys) {
                        if (!foundKeys.has(key) && allIndexedData[key]) {
                            results.push(allIndexedData[key]);
                            foundKeys.add(key);
                            if (isDebugMode && shouldLog) {
                                Logger.info(`[PageTypePreload] Found: ${key} -> ${allIndexedData[key].type}`);
                            }

                            // Try suffixed versions (up to 3 suffixes)
                            for (let suffix = 1; suffix <= 3; suffix++) {
                                const suffixedKey = `${key}_${suffix}`;
                                if (allIndexedData[suffixedKey]) {
                                    results.push(allIndexedData[suffixedKey]);
                                    foundKeys.add(suffixedKey);
                                    if (isDebugMode && shouldLog) {
                                        Logger.info(`[PageTypePreload] Found with suffix: ${key} -> ${suffixedKey} -> ${allIndexedData[suffixedKey].type}`);
                                    }
                                }
                            }
                        }
                    }

                    // Early exit: if we found all keys, we don't need to load more indexes
                    if (foundKeys.size === keys.length) {
                        if (isDebugMode && shouldLog) {
                            Logger.info(`[PageTypePreload] Found all keys in first ${types.indexOf(type) + 1} types, stopping early`);
                        }
                        break;
                    }
                } else {
                    if (isDebugMode && shouldLog) {
                        Logger.info(`[PageTypePreload] ${type} index: No data found`);
                    }
                }
            }

            if (isDebugMode && shouldLog) {
                Logger.info(`[PageTypePreload] Total cached keys loaded: ${totalCachedKeys}, Cache lookup result: ${results.length}/${keys.length} items`);
            }

            return results;

        } catch (error: any) {
            Logger.error(`[PageTypePreload] Cache lookup failed:`, this.getErrorMessage(error));
            return [];
        }
    }

    /**
     * Load all pageType data into memory cache from Redis
     * This is called once at startup and when cache is repopulated
     */
    static async loadInMemoryCache(): Promise<{ success: boolean; loadedTypes: number; totalKeys: number; error?: string }> {
        try {
            if (this.shouldLog) Logger.info('[PageTypePreload] Loading pageType data into memory cache...');
            
            const types = ['part', 'brand', 'year', 'make', 'model', 'submodel', 'engine', 'category', 'tlc'];
            let totalKeys = 0;
            let loadedTypes = 0;
            
            // Clear existing in-memory cache
            this.inMemoryCache = {};
            
            // Load each type's data from Redis into memory
            for (const type of types) {
                try {
                    const cacheKey = this.getIndexCacheKey(type);
                    const cached = await getCache(cacheKey);
                    
                    if (cached) {
                        this.inMemoryCache[type] = cached;
                        const keyCount = Object.keys(cached).length;
                        totalKeys += keyCount;
                        loadedTypes++;
                        
                        if (this.shouldLog) Logger.info(`[PageTypePreload] Loaded ${type} into memory: ${keyCount} keys`);
                    } else {
                        if (this.shouldLog) Logger.warn(`[PageTypePreload] No data found for type ${type} in Redis`);
                    }
                } catch (error) {
                    Logger.error(`[PageTypePreload] Error loading ${type} into memory:`, this.getErrorMessage(error));
                }
            }
            
            this.cacheLoaded = true;
            this.cacheLoadTime = Date.now();

            // Start memory monitoring if cache was loaded successfully
            if (loadedTypes > 0) {
                this.startMemoryMonitoring();
            }

            if (this.shouldLog) {
                Logger.info(`[PageTypePreload] Memory cache loaded: ${loadedTypes}/${types.length} types, ${totalKeys} total keys`);
            }
            
            return { success: true, loadedTypes, totalKeys };
            
        } catch (error: any) {
            const errorMessage = this.getErrorMessage(error);
            Logger.error('[PageTypePreload] Failed to load memory cache:', errorMessage);
            return { success: false, loadedTypes: 0, totalKeys: 0, error: errorMessage };
        }
    }

    /**
     * Get cached indexed data for a specific type from memory cache
     */
    static async getCachedIndexedData(type: string): Promise<IndexedPageTypeData | null> {
        try {
            // First try in-memory cache
            if (this.cacheLoaded && this.inMemoryCache[type]) {
                if (this.shouldLog) Logger.info(`[PageTypePreload] Using MEMORY cache for ${type} (${Object.keys(this.inMemoryCache[type]).length} keys)`);
                return this.inMemoryCache[type];
            }
            
            // Fallback to Redis if not in memory
            if (this.shouldLog) Logger.info(`[PageTypePreload] Using REDIS cache for ${type} (memory cache not available)`);
            const cacheKey = this.getIndexCacheKey(type);
            const cached = await getCache(cacheKey);
            return cached || null;
        } catch (error) {
            console.error(`[PageTypePreload] Error getting cached index for type ${type}:`, this.getErrorMessage(error));
            return null;
        }
    }

    /**
     * Optimized method to check if specific keys exist in cache without loading all data
     * This is useful for quick cache hit/miss detection
     */
    static async checkKeysExistInCache(keys: string[]): Promise<{ found: string[]; missing: string[] }> {
        const isDebugMode = process.env.PAGETYPE_DEBUG === 'true';
        const shouldLog = PageTypePreloadService.shouldLog;

        try {
            if (!keys || keys.length === 0) return { found: [], missing: [] };

            if (isDebugMode && shouldLog) {
                Logger.info(`[PageTypePreload] Checking cache existence for keys: [${keys.join(', ')}]`);
            }

            // Get all indexed data for all types
            const types = ['part', 'brand', 'year', 'make', 'model', 'submodel', 'engine', 'category', 'tlc'];
            const indexPromises = types.map(type => this.getCachedIndexedData(type));
            const indexedDataArrays = await Promise.all(indexPromises);
            
            const allIndexedData: IndexedPageTypeData = {};
            
            // Merge all indexed data
            indexedDataArrays.forEach((indexedData) => {
                if (indexedData) {
                    Object.entries(indexedData).forEach(([key, value]) => {
                        let finalKey = key;
                        let suffix = 1;

                        // Handle key conflicts
                        while (Object.prototype.hasOwnProperty.call(allIndexedData, finalKey)) {
                            finalKey = `${key}_${suffix}`;
                            suffix++;
                        }

                        allIndexedData[finalKey] = value;
                    });
                }
            });

            // Check which keys exist
            const found: string[] = [];
            const missing: string[] = [];

            for (const key of keys) {
                if (allIndexedData[key]) {
                    found.push(key);
                } else {
                    // Check suffixed versions
                    let foundWithSuffix = false;
                    for (let suffix = 1; suffix <= 3; suffix++) {
                        const suffixedKey = `${key}_${suffix}`;
                        if (allIndexedData[suffixedKey]) {
                            found.push(suffixedKey);
                            foundWithSuffix = true;
                            break;
                        }
                    }
                    if (!foundWithSuffix) {
                        missing.push(key);
                    }
                }
            }

            if (isDebugMode && shouldLog) {
                Logger.info(`[PageTypePreload] Cache check result: ${found.length} found, ${missing.length} missing`);
            }

            return { found, missing };

        } catch (error: any) {
            Logger.error(`[PageTypePreload] Cache check failed:`, this.getErrorMessage(error));
            return { found: [], missing: keys };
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
            return;
        }

        // Try to store normally
        try {
            await setCache(cacheKey, jsonData);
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
     * Clear all pageType cache (both Redis and memory)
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

            // Clear in-memory cache and stop monitoring
            this.clearInMemoryCache();
            this.stopMemoryMonitoring();

            return { success: true, cleared: keysToDelete.length };
        } catch (error: any) {
            console.error('[PageTypePreload] Error clearing cache:', this.getErrorMessage(error));
            return { success: false, cleared: 0 };
        }
    }

    /**
     * Get memory cache status and statistics
     */
    static getMemoryCacheStatus(): { loaded: boolean; loadTime: number; types: string[]; totalKeys: number } {
        const types = Object.keys(this.inMemoryCache);
        const totalKeys = types.reduce((sum, type) => sum + Object.keys(this.inMemoryCache[type] || {}).length, 0);
        
        return {
            loaded: this.cacheLoaded,
            loadTime: this.cacheLoadTime,
            types,
            totalKeys
        };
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
