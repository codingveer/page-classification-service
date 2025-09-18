import Logger from "../../utils/shared/core/Logger";
import { PageTypePreloadService } from "./pageType.preload.service";
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";

interface CacheStatusResponse {
    healthy: boolean;
    metadata?: any;
    error?: string;
}

interface PreloadResponse {
    success: boolean;
    stats: any;
    error?: string;
}

/**
 * Cache management utilities for pageType service
 * Provides endpoints and utilities for cache operations
 */
export class PageTypeCacheManagement {

    static shouldLog = process.env.isBot !== "true" && process.env.NODE_ENV !== 'production';
    
    /**
     * Register cache management routes
     */
    static registerRoutes(fastify: FastifyInstance) {
        // Cache status endpoint
        fastify.get('/admin/cache/pageType/status', {
            schema: {
                description: 'Get pageType cache status',
                tags: ['Admin', 'Cache'],
                response: {
                    200: {
                        type: 'object',
                        properties: {
                            healthy: { type: 'boolean' },
                            metadata: { type: 'object' },
                            error: { type: 'string' }
                        }
                    }
                }
            }
        }, this.getCacheStatus);

        // Preload cache endpoint
        fastify.post('/admin/cache/pageType/preload', {
            schema: {
                description: 'Preload pageType data into Redis cache',
                tags: ['Admin', 'Cache'],
                response: {
                    200: {
                        type: 'object',
                        properties: {
                            success: { type: 'boolean' },
                            stats: { type: 'object' },
                            error: { type: 'string' }
                        }
                    }
                }
            }
        }, this.preloadCache);

        // Clear cache endpoint
        fastify.delete('/admin/cache/pageType/clear', {
            schema: {
                description: 'Clear all pageType cache',
                tags: ['Admin', 'Cache'],
                response: {
                    200: {
                        type: 'object',
                        properties: {
                            success: { type: 'boolean' },
                            cleared: { type: 'number' },
                            error: { type: 'string' }
                        }
                    }
                }
            }
        }, this.clearCache);

        // Refresh cache endpoint (clear + preload)
        fastify.post('/admin/cache/pageType/refresh', {
            schema: {
                description: 'Refresh pageType cache (clear + preload)',
                tags: ['Admin', 'Cache'],
                response: {
                    200: {
                        type: 'object',
                        properties: {
                            success: { type: 'boolean' },
                            stats: { type: 'object' },
                            cleared: { type: 'number' },
                            error: { type: 'string' }
                        }
                    }
                }
            }
        }, this.refreshCache);
    }

    /**
     * Get cache status handler
     */
    private static async getCacheStatus(
        request: FastifyRequest,
        reply: FastifyReply
    ): Promise<CacheStatusResponse> {
        try {
            const status = await PageTypePreloadService.getCacheStatus();
            reply.code(status.healthy ? 200 : 404);
            return status;
        } catch (error: any) {
            reply.code(500);
            return {
                healthy: false,
                error: `Error checking cache status: ${error.message}`
            };
        }
    }

    /**
     * Preload cache handler
     */
    private static async preloadCache(
        request: FastifyRequest,
        reply: FastifyReply
    ): Promise<PreloadResponse> {
        try {
            if (PageTypeCacheManagement.shouldLog) Logger.info('[CacheManagement] Manual cache preload requested');
            const result = await PageTypePreloadService.preloadAllPageTypeData();
            
            reply.code(result.success ? 200 : 500);
            return result;
        } catch (error: any) {
            reply.code(500);
            return {
                success: false,
                stats: { totalRecords: 0, types: [], typeCounts: {}, cacheKeys: 0 },
                error: `Error preloading cache: ${error.message}`
            };
        }
    }

    /**
     * Clear cache handler
     */
    private static async clearCache(
        request: FastifyRequest,
        reply: FastifyReply
    ): Promise<{ success: boolean; cleared: number; error?: string }> {
        try {
            if (PageTypeCacheManagement.shouldLog) Logger.info('[CacheManagement] Manual cache clear requested');
            const result = await PageTypePreloadService.clearCache();
            
            reply.code(result.success ? 200 : 500);
            return result;
        } catch (error: any) {
            reply.code(500);
            return {
                success: false,
                cleared: 0,
                error: `Error clearing cache: ${error.message}`
            };
        }
    }

    /**
     * Refresh cache handler (clear + preload)
     */
    private static async refreshCache(
        request: FastifyRequest,
        reply: FastifyReply
    ): Promise<{ success: boolean; stats: any; cleared: number; error?: string }> {
        try {
            if (PageTypeCacheManagement.shouldLog) Logger.info('[CacheManagement] Manual cache refresh requested');
            
            // First clear the cache
            const clearResult = await PageTypePreloadService.clearCache();
            if (!clearResult.success) {
                reply.code(500);
                return {
                    success: false,
                    stats: { totalRecords: 0, types: [], typeCounts: {}, cacheKeys: 0 },
                    cleared: 0,
                    error: 'Failed to clear cache before refresh'
                };
            }

            // Then preload fresh data
            const preloadResult = await PageTypePreloadService.preloadAllPageTypeData();
            
            reply.code(preloadResult.success ? 200 : 500);
            return {
                success: preloadResult.success,
                stats: preloadResult.stats,
                cleared: clearResult.cleared,
                error: preloadResult.error
            };
        } catch (error: any) {
            reply.code(500);
            return {
                success: false,
                stats: { totalRecords: 0, types: [], typeCounts: {}, cacheKeys: 0 },
                cleared: 0,
                error: `Error refreshing cache: ${error.message}`
            };
        }
    }

    /**
     * Automatic cache warming on application startup
     */
    static async warmCacheOnStartup(): Promise<void> {
        try {
            if (PageTypeCacheManagement.shouldLog) Logger.info('[CacheManagement] Checking cache status on startup...');
            
            const status = await PageTypePreloadService.getCacheStatus();
            
            if (!status.healthy) {
                if (PageTypeCacheManagement.shouldLog) Logger.info('[CacheManagement] Cache not healthy, preloading data...');
                const result = await PageTypePreloadService.preloadAllPageTypeData();
                
                if (result.success) {
                    if (PageTypeCacheManagement.shouldLog) Logger.info('[CacheManagement] Cache successfully warmed on startup');
                } else {
                    const errorMessage = typeof result.error === 'string' ? result.error : JSON.stringify(result.error);
                    Logger.error('[CacheManagement] Failed to warm cache on startup:', errorMessage);
                }
            } else {
                const { cacheAgeHours } = status.metadata;
                const persistForever = PageTypePreloadService.shouldPersistCache();
                
                if (persistForever) {
                    const memoryUsage = (PageTypePreloadService as any).getMemoryUsage?.() || 0;
                    Logger.info(`[CacheManagement] Cache is healthy (${cacheAgeHours}h old) - PERSISTENT CACHE (no expiration) - Memory: ${Math.round(memoryUsage / 1024)}KB`);
                } else {
                    Logger.info(`[CacheManagement] Cache is healthy (${cacheAgeHours}h old) - TTL: ${PageTypePreloadService.getCacheTTL()}s`);
                    
                    // Only refresh if cache is older than 12 hours and not persistent
                    if (cacheAgeHours > 12) {
                        if (PageTypeCacheManagement.shouldLog) Logger.info('[CacheManagement] Cache is stale, refreshing...');
                        const result = await PageTypePreloadService.preloadAllPageTypeData();
                        
                        if (result.success) {
                            if (PageTypeCacheManagement.shouldLog) Logger.info('[CacheManagement] Cache refreshed on startup');
                        } else {
                            const errorMessage = typeof result.error === 'string' ? result.error : JSON.stringify(result.error);
                            Logger.error('[CacheManagement] Failed to refresh cache on startup:', errorMessage);
                        }
                    }
                }
            }
        } catch (error: any) {
            Logger.error('[CacheManagement] Error during startup cache warming:', error.message);
        }
    }

    /**
     * Schedule periodic cache refresh (optional)
     */
    static schedulePeriodicRefresh(intervalHours: number = 24): NodeJS.Timeout {
        const intervalMs = intervalHours * 60 * 60 * 1000;
        
        if (PageTypeCacheManagement.shouldLog) Logger.info(`[CacheManagement] Scheduling periodic cache refresh every ${intervalHours} hours`);
        
        return setInterval(async () => {
            try {
                if (PageTypeCacheManagement.shouldLog) Logger.info('[CacheManagement] Periodic cache refresh starting...');
                const result = await PageTypePreloadService.preloadAllPageTypeData();
                
                if (result.success) {
                    if (PageTypeCacheManagement.shouldLog) Logger.info('[CacheManagement] Periodic cache refresh completed');
                } else {
                    const errorMessage = typeof result.error === 'string' ? result.error : JSON.stringify(result.error);
                    Logger.error('[CacheManagement]  Periodic cache refresh failed:', errorMessage);
                }
            } catch (error: any) {
                Logger.error('[CacheManagement]  Error during periodic cache refresh:', error.message);
            }
        }, intervalMs);
    }
}

export default PageTypeCacheManagement;
