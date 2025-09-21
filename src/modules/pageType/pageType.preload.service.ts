import Logger from '../../utils/shared/core/Logger';
import { PageTypeItem, GroupedPageTypeData, IndexedPageTypeData } from './types/PageTypeInterfaces';
import { PageTypeCacheService } from './services/PageTypeCacheService';
import { PageTypeMemoryService } from './services/PageTypeMemoryService';
import { PageTypeDataService } from './services/PageTypeDataService';
import { PageTypeMonitoringService } from './services/PageTypeMonitoringService';

/**
 * Refactored PageType Preload Service using Composition Pattern
 *
 * This service maintains backward compatibility while using specialized services:
 * - PageTypeCacheService: Redis cache operations
 * - PageTypeMemoryService: In-memory cache management
 * - PageTypeDataService: Database operations and data transformation
 * - PageTypeMonitoringService: Health monitoring and performance tracking
 *
 * Benefits:
 * - Single Responsibility Principle: Each service has a clear purpose
 * - Better testability: Services can be tested in isolation
 * - Improved maintainability: Changes to one concern don't affect others
 * - Enhanced monitoring: Dedicated monitoring service provides better insights
 */
export default class PageTypePreloadService {
    private static shouldLog = process.env.isBot !== "true" && process.env.NODE_ENV !== 'production';
    private static repopulationInProgress = false;
    private static lastRepopulationAttempt = 0;
    private static readonly REPOPULATION_COOLDOWN = 300000; // 5 minutes

    /**
     * Check if cache should be persisted (always true for this service)
     */
    static shouldPersistCache(): boolean {
        return true;
    }

    /**
     * Get cache TTL (0 = no expiration)
     */
    static getCacheTTL(): number {
        return 0; // No expiration
    }

    /**
     * Repopulate cache if needed based on health checks
     */
    static async repopulateCacheIfNeeded(): Promise<{ success: boolean; stats: any; error?: string }> {
        const startTime = Date.now();

        try {
            // Check cooldown period
            if (this.repopulationInProgress) {
                return {
                    success: false,
                    stats: { reason: 'repopulation_in_progress' },
                    error: 'Repopulation already in progress'
                };
            }

            const timeSinceLastAttempt = Date.now() - this.lastRepopulationAttempt;
            if (timeSinceLastAttempt < this.REPOPULATION_COOLDOWN) {
                const remainingCooldown = Math.ceil((this.REPOPULATION_COOLDOWN - timeSinceLastAttempt) / 1000);
                return {
                    success: false,
                    stats: { reason: 'cooldown_active', remainingSeconds: remainingCooldown },
                    error: `Repopulation cooldown active. Wait ${remainingCooldown} seconds.`
                };
            }

            // Check if repopulation is needed
            const cachePopulated = await PageTypeCacheService.isCachePopulated();
            const memoryReady = PageTypeMemoryService.isCacheReady();

            if (cachePopulated && memoryReady) {
                return {
                    success: true,
                    stats: { reason: 'already_populated', cached: true, inMemory: true },
                };
            }

            // Perform repopulation
            this.lastRepopulationAttempt = Date.now();
            const result = await this.preloadAllPageTypeData();

            return result;

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            Logger.error('[PageTypePreloadService] Repopulation check failed:', error);

            return {
                success: false,
                stats: { duration: Date.now() - startTime },
                error: errorMessage
            };
        }
    }

    /**
     * Preload all PageType data from database to cache and memory
     */
    static async preloadAllPageTypeData(): Promise<{ success: boolean; stats: any; error?: string }> {
        const startTime = Date.now();

        if (this.repopulationInProgress) {
            return {
                success: false,
                stats: { reason: 'already_in_progress' },
                error: 'Repopulation already in progress'
            };
        }

        this.repopulationInProgress = true;

        try {
            if (this.shouldLog) Logger.info('[PageTypePreload] Starting pageType data preload...');

            // Step 1: Fetch data from database
            if (this.shouldLog) Logger.info('[PageTypePreload] Fetching data from DocumentDB...');
            const queryResult = await PageTypeDataService.fetchAllPageTypes();

            if (queryResult.data.length === 0) {
                throw new Error('No pageType data found in DocumentDB');
            }

            if (this.shouldLog) Logger.info(`[PageTypePreload] Found ${queryResult.data.length} pageType records`);

            // Step 2: Validate data integrity
            const validation = PageTypeDataService.validatePageTypeData(queryResult.data);
            if (!validation.isValid) {
                Logger.warn('[PageTypePreloadService] Data validation warnings:', {
                    errors: validation.errors.slice(0, 5), // Log first 5 errors
                    summary: validation.summary
                });
            }

            // Step 3: Transform data to grouped format
            const groupedData = PageTypeDataService.transformToGroupedData(queryResult.data);

            // Step 4: Transform to indexed format for Redis and memory
            const indexedData = PageTypeDataService.transformToIndexedData(groupedData);

            // Step 5: Store in Redis cache with original logging style
            const cacheOperations = Object.entries(groupedData).map(([type, items]) => {
                const groupJson = JSON.stringify(items);
                const indexJson = JSON.stringify(indexedData[type]);
                const groupSizeKB = Math.round(groupJson.length / 1024);
                const indexSizeKB = Math.round(indexJson.length / 1024);

                if (this.shouldLog) {
                    Logger.info(`[PageTypePreload] ${type} group: ${items.length} items, ${groupSizeKB}KB`);
                    Logger.info(`[PageTypePreload] ${type} index: ${Object.keys(indexedData[type]).length} keys, ${indexSizeKB}KB`);
                }

                return {
                    type,
                    groupedData: items,
                    indexedData: indexedData[type]
                };
            });

            const cacheResult = await PageTypeCacheService.bulkSetCache(cacheOperations);

            if (cacheResult.failed.length > 0) {
                Logger.warn('[PageTypePreloadService] Some cache operations failed:', {
                    failed: cacheResult.failed.map(f => ({ type: f.type, error: f.error }))
                });
            }

            // Step 6: Load into in-memory cache
            PageTypeMemoryService.loadFromGroupedData(groupedData);

            // Step 7: Store metadata cache (like original implementation)
            const memoryStats = PageTypeMemoryService.getMemoryStats();
            const metadata = {
                totalRecords: queryResult.data.length,
                types: Object.keys(groupedData),
                typeCounts: Object.fromEntries(
                    Object.entries(groupedData).map(([type, items]) => [type, items.length])
                ),
                lastUpdated: new Date().toISOString(),
                memorySizeMB: memoryStats.cacheUsageMB,
                loadTimeMs: Date.now() - startTime
            };

            const metadataResult = await PageTypeCacheService.setMetadata(metadata);
            if (!metadataResult.success) {
                Logger.warn('[PageTypePreloadService] Failed to store metadata cache:', metadataResult.error);
            }

            // Step 8: Generate statistics
            const stats = {
                databaseQuery: {
                    recordCount: queryResult.totalCount,
                    queryTime: queryResult.queryTime
                },
                validation: validation.summary,
                cache: {
                    successful: cacheResult.successful.length,
                    failed: cacheResult.failed.length,
                    totalDuration: cacheResult.totalDuration
                },
                memory: PageTypeMemoryService.getCacheInfo(),
                totalDuration: Date.now() - startTime
            };

            // Step 8: Verify final state
            const finalVerification = {
                cachePopulated: await PageTypeCacheService.isCachePopulated(),
                memoryReady: PageTypeMemoryService.isCacheReady(),
                memoryHealthy: PageTypeMemoryService.isMemoryUsageHealthy()
            };

            const success = finalVerification.cachePopulated && finalVerification.memoryReady;

            if (success) {
                Logger.info('[PageTypePreloadService] PageType data preload completed successfully', {
                    ...stats,
                    verification: finalVerification
                });
            } else {
                Logger.error('[PageTypePreloadService] PageType data preload verification failed', {
                    ...stats,
                    verification: finalVerification
                });
            }

            return {
                success,
                stats: {
                    ...stats,
                    verification: finalVerification
                }
            };

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            Logger.error('[PageTypePreloadService] PageType data preload failed:', error);

            return {
                success: false,
                stats: {
                    duration: Date.now() - startTime,
                    stage: 'unknown'
                },
                error: errorMessage
            };

        } finally {
            this.repopulationInProgress = false;
        }
    }

    /**
     * Get cached PageType data by keys (backward compatibility method)
     */
    static async getCachedPageTypeDataByKeys(keys: string[]): Promise<PageTypeItem[]> {
        try {
            const results: PageTypeItem[] = [];

            // Try in-memory cache first (fastest)
            if (PageTypeMemoryService.isCacheReady()) {
                for (const key of keys) {
                    // Extract type from key (assuming format: type_key)
                    const parts = key.split('_');
                    if (parts.length >= 2) {
                        const type = parts[0];
                        const item = PageTypeMemoryService.getItem(type, key);
                        if (item) {
                            results.push(item);
                        }
                    }
                }

                if (results.length === keys.length) {
                    return results; // All found in memory
                }
            }

            // Fallback to Redis cache for missing items
            const missing = keys.filter(key => !results.some(item => item.key === key));

            for (const key of missing) {
                const parts = key.split('_');
                if (parts.length >= 2) {
                    const type = parts[0];
                    const indexedData = await PageTypeCacheService.getIndexedCache(type);

                    if (indexedData && indexedData[key]) {
                        results.push(indexedData[key]);
                    }
                }
            }

            return results;

        } catch (error) {
            Logger.error('[PageTypePreloadService] Failed to get cached data by keys:', { keys, error });
            return [];
        }
    }

    /**
     * Load in-memory cache from Redis (backward compatibility method)
     */
    static async loadInMemoryCache(): Promise<{ success: boolean; loadedTypes: number; totalKeys: number; error?: string }> {
        try {
            if (PageTypeMemoryService.isCacheReady()) {
                const info = PageTypeMemoryService.getCacheInfo();
                return {
                    success: true,
                    loadedTypes: info.typesCount,
                    totalKeys: info.totalRecords
                };
            }

            // Load from Redis
            const types = PageTypeCacheService.getSupportedTypes();
            const groupedData: GroupedPageTypeData = {};
            let loadedTypes = 0;
            let totalKeys = 0;

            for (const type of types) {
                const typeData = await PageTypeCacheService.getGroupedCache(type);
                if (typeData && typeData.length > 0) {
                    groupedData[type] = typeData;
                    loadedTypes++;
                    totalKeys += typeData.length;
                }
            }

            if (loadedTypes > 0) {
                PageTypeMemoryService.loadFromGroupedData(groupedData);
            }

            return {
                success: loadedTypes > 0,
                loadedTypes,
                totalKeys
            };

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            Logger.error('[PageTypePreloadService] Failed to load in-memory cache:', error);

            return {
                success: false,
                loadedTypes: 0,
                totalKeys: 0,
                error: errorMessage
            };
        }
    }

    /**
     * Get cached indexed data for a specific type (backward compatibility method)
     */
    static async getCachedIndexedData(type: string): Promise<IndexedPageTypeData | null> {
        try {
            // Try in-memory cache first
            const memoryData = PageTypeMemoryService.getIndexedData(type);
            if (memoryData) {
                return memoryData;
            }

            // Fallback to Redis cache
            return await PageTypeCacheService.getIndexedCache(type);

        } catch (error) {
            Logger.error(`[PageTypePreloadService] Failed to get cached indexed data for type ${type}:`, error);
            return null;
        }
    }

    /**
     * Check if keys exist in cache (backward compatibility method)
     */
    static async checkKeysExistInCache(keys: string[]): Promise<{ found: string[]; missing: string[] }> {
        const found: string[] = [];
        const missing: string[] = [];

        try {
            // Check in-memory cache first
            if (PageTypeMemoryService.isCacheReady()) {
                for (const key of keys) {
                    const parts = key.split('_');
                    if (parts.length >= 2) {
                        const type = parts[0];
                        const item = PageTypeMemoryService.getItem(type, key);
                        if (item) {
                            found.push(key);
                        } else {
                            missing.push(key);
                        }
                    } else {
                        missing.push(key);
                    }
                }
            } else {
                // If memory cache not ready, check Redis
                for (const key of keys) {
                    const parts = key.split('_');
                    if (parts.length >= 2) {
                        const type = parts[0];
                        const indexedData = await PageTypeCacheService.getIndexedCache(type);

                        if (indexedData && indexedData[key]) {
                            found.push(key);
                        } else {
                            missing.push(key);
                        }
                    } else {
                        missing.push(key);
                    }
                }
            }

        } catch (error) {
            Logger.error('[PageTypePreloadService] Failed to check keys in cache:', { keys, error });
            // On error, assume all keys are missing
            return { found: [], missing: keys };
        }

        return { found, missing };
    }

    /**
     * Get cached group data for a specific type (backward compatibility method)
     */
    static async getCachedGroupData(type: string): Promise<PageTypeItem[] | null> {
        try {
            // Try in-memory cache first
            const memoryData = PageTypeMemoryService.getItemsByType(type);
            if (memoryData.length > 0) {
                return memoryData;
            }

            // Fallback to Redis cache
            return await PageTypeCacheService.getGroupedCache(type);

        } catch (error) {
            Logger.error(`[PageTypePreloadService] Failed to get cached group data for type ${type}:`, error);
            return null;
        }
    }

    /**
     * Store data safely (deprecated - use PageTypeCacheService directly)
     */
    static async storeDataSafely(cacheKey: string, jsonData: string, dataType: string): Promise<void> {
        Logger.warn('[PageTypePreloadService] storeDataSafely is deprecated. Use PageTypeCacheService directly.');
        // This method is kept for backward compatibility but should not be used
        throw new Error('storeDataSafely is deprecated. Use PageTypeCacheService directly.');
    }

    /**
     * Get cache status (backward compatibility method)
     */
    static async getCacheStatus(): Promise<{ healthy: boolean; metadata?: any; error?: string }> {
        try {
            // Get metadata cache (like original implementation)
            const metadataCache = await PageTypeCacheService.getMetadata();

            if (!metadataCache) {
                return { healthy: false, error: 'No cache metadata found' };
            }

            // Calculate cache age
            const cacheAge = Date.now() - new Date(metadataCache.lastUpdated).getTime();
            const cacheAgeHours = Math.round(cacheAge / (1000 * 60 * 60));

            // Check if cache is healthy
            const memoryReady = PageTypeMemoryService.isCacheReady();
            const memoryValidation = PageTypeMemoryService.validateCacheIntegrity();

            const healthy = memoryReady && memoryValidation.isValid && metadataCache.totalRecords > 0;

            return {
                healthy,
                metadata: {
                    ...metadataCache,
                    cacheAgeHours
                }
            };

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            Logger.error('[PageTypePreloadService] Failed to get cache status:', error);

            return {
                healthy: false,
                error: errorMessage
            };
        }
    }

    /**
     * Clear all cache data (backward compatibility method)
     */
    static async clearCache(): Promise<{ success: boolean; cleared: number }> {
        try {
            let cleared = 0;

            // Clear Redis cache
            await PageTypeCacheService.clearCache();
            cleared += PageTypeCacheService.getSupportedTypes().length * 2; // group + index keys

            // Clear in-memory cache
            PageTypeMemoryService.clearInMemoryCache();

            Logger.info('[PageTypePreloadService] All cache data cleared', { cleared });

            return { success: true, cleared };

        } catch (error) {
            Logger.error('[PageTypePreloadService] Failed to clear cache:', error);
            return { success: false, cleared: 0 };
        }
    }

    /**
     * Get memory cache status (backward compatibility method)
     */
    static getMemoryCacheStatus(): { loaded: boolean; loadTime: number; types: string[]; totalKeys: number } {
        const info = PageTypeMemoryService.getCacheInfo();

        return {
            loaded: info.isLoaded,
            loadTime: info.loadTime,
            types: PageTypeMemoryService.getAvailableTypes(),
            totalKeys: info.totalRecords
        };
    }

    /**
     * Start monitoring services (new method)
     */
    static startMonitoring(): void {
        if (this.shouldLog) {
            Logger.info('[PageTypePreloadService] Starting monitoring services');
        }
        // Note: Individual services handle their own monitoring
        // This could be extended to start a global monitoring service
    }

    /**
     * Stop monitoring services (new method)
     */
    static stopMonitoring(): void {
        if (this.shouldLog) {
            Logger.info('[PageTypePreloadService] Stopping monitoring services');
        }
        // Note: Individual services handle their own monitoring
        // This could be extended to stop a global monitoring service
    }

    /**
     * Get comprehensive health report (new method)
     */
    static async getHealthReport(): Promise<{
        timestamp: string;
        overall: boolean;
        services: {
            cache: any;
            memory: any;
            database: any;
        };
        recommendations: string[];
    }> {
        try {
            // Cache health
            const cacheStats = await PageTypeCacheService.getCacheStats();
            const cacheHealthy = cacheStats.populatedTypes.length > 0;

            // Memory health
            const memoryStats = PageTypeMemoryService.getMemoryStats();
            const memoryValidation = PageTypeMemoryService.validateCacheIntegrity();
            const memoryHealthy = PageTypeMemoryService.isCacheReady() && memoryValidation.isValid;

            // Database health (simple check)
            let databaseHealthy = false;
            let databaseStats = null;
            try {
                const dbResult = await PageTypeDataService.fetchAllPageTypes();
                databaseHealthy = dbResult.data.length > 0;
                databaseStats = PageTypeDataService.getDataStatistics(dbResult.data);
            } catch (error) {
                Logger.warn('[PageTypePreloadService] Database health check failed:', error);
            }

            // Generate recommendations
            const recommendations: string[] = [];

            if (!cacheHealthy) {
                recommendations.push('Redis cache is not properly populated. Consider running preloadAllPageTypeData().');
            }

            if (!memoryHealthy) {
                recommendations.push('In-memory cache is not healthy. Check memory usage and data integrity.');
            }

            if (!databaseHealthy) {
                recommendations.push('Database health check failed. Verify database connectivity and data availability.');
            }

            if (!PageTypeMemoryService.isMemoryUsageHealthy()) {
                recommendations.push('Memory usage is high. Consider increasing memory limits or optimizing cache size.');
            }

            const overall = cacheHealthy && memoryHealthy && databaseHealthy;

            return {
                timestamp: new Date().toISOString(),
                overall,
                services: {
                    cache: { healthy: cacheHealthy, stats: cacheStats },
                    memory: { healthy: memoryHealthy, stats: memoryStats, validation: memoryValidation },
                    database: { healthy: databaseHealthy, stats: databaseStats }
                },
                recommendations
            };

        } catch (error) {
            Logger.error('[PageTypePreloadService] Failed to generate health report:', error);

            return {
                timestamp: new Date().toISOString(),
                overall: false,
                services: {
                    cache: { healthy: false, error: 'Health check failed' },
                    memory: { healthy: false, error: 'Health check failed' },
                    database: { healthy: false, error: 'Health check failed' }
                },
                recommendations: ['Health check system failed. Manual investigation required.']
            };
        }
    }
}