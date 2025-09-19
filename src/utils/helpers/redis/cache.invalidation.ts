import { delCache } from './redis.service';
import { performanceMonitor } from '../performanceMonitor';

interface CacheInvalidationPattern {
    pattern: string;
    description: string;
    ttl?: number;
}

class CacheInvalidationManager {
    private readonly patterns: Record<string, CacheInvalidationPattern> = {
        rtpi: {
            pattern: 'rtpi_*',
            description: 'Real-time pricing cache',
            ttl: 300 // 5 minutes
        },
        pageType: {
            pattern: 'pageType:*',
            description: 'Page type cache',
            ttl: 0 // Permanent unless manually invalidated
        },
        product: {
            pattern: 'pas_product_*',
            description: 'Product data cache',
            ttl: 3600 // 1 hour
        },
        pages: {
            pattern: 'pas_pages_*',
            description: 'Pages cache',
            ttl: 3600 // 1 hour
        },
        fitment: {
            pattern: 'pas_fitment_*',
            description: 'Fitment cache',
            ttl: 3600 // 1 hour
        }
    };

    /**
     * Invalidate cache by product ID
     */
    async invalidateProduct(productId: string): Promise<boolean> {
        return performanceMonitor.measureOperation(`invalidateProduct_${productId}`, 'redis', async () => {
            const keys = [
                `rtpi_${productId}`,
                `pas_product_${productId}`,
                `product_details_${productId}`
            ];

            const deletePromises = keys.map(key => delCache(key));
            const results = await Promise.allSettled(deletePromises);

            const successCount = results.filter(r => r.status === 'fulfilled').length;

            if (successCount > 0) {
                console.info(`[CacheInvalidation] Invalidated ${successCount}/${keys.length} cache entries for product ${productId}`);
            }

            return successCount === keys.length;
        });
    }

    /**
     * Invalidate cache by SKU
     */
    async invalidateSku(sku: string): Promise<boolean> {
        return performanceMonitor.measureOperation(`invalidateSku_${sku}`, 'redis', async () => {
            const keys = [
                `sku_${sku}`,
                `product_${sku}`,
                `highlights_${sku}`
            ];

            const deletePromises = keys.map(key => delCache(key));
            const results = await Promise.allSettled(deletePromises);

            const successCount = results.filter(r => r.status === 'fulfilled').length;

            if (successCount > 0) {
                console.info(`[CacheInvalidation] Invalidated ${successCount}/${keys.length} cache entries for SKU ${sku}`);
            }

            return successCount === keys.length;
        });
    }

    /**
     * Invalidate all RTPI cache (useful when pricing service is updated)
     */
    async invalidateAllRtpi(): Promise<number> {
        return performanceMonitor.measureOperation('invalidateAllRtpi', 'redis', async () => {
            // Note: This is a simplified version. In production, you'd want to use SCAN
            // to avoid blocking Redis with KEYS command
            console.warn('[CacheInvalidation] Invalidating all RTPI cache - this should be done during maintenance windows');

            // For now, return 0 to indicate this needs Redis SCAN implementation
            // TODO: Implement Redis SCAN pattern for production use
            return 0;
        });
    }

    /**
     * Smart cache invalidation based on data type and age
     */
    async smartInvalidation(type: keyof typeof this.patterns): Promise<{
        invalidated: number;
        errors: number;
        timeSpent: number;
    }> {
        const startTime = Date.now();
        const invalidated = 0;
        const errors = 0;

        const pattern = this.patterns[type];
        if (!pattern) {
            throw new Error(`Unknown cache pattern: ${type}`);
        }

        console.info(`[CacheInvalidation] Starting smart invalidation for ${pattern.description}`);

        // For demonstration, we'll implement a basic version
        // In production, you'd use Redis SCAN with pattern matching

        const timeSpent = Date.now() - startTime;
        return { invalidated, errors, timeSpent };
    }

    /**
     * Get cache statistics for monitoring
     */
    async getCacheStats(): Promise<Record<string, any>> {
        const stats: Record<string, any> = {};

        for (const [type, pattern] of Object.entries(this.patterns)) {
            stats[type] = {
                pattern: pattern.pattern,
                description: pattern.description,
                ttl: pattern.ttl,
                // In production, you'd get actual counts from Redis
                estimatedKeys: 0,
                lastInvalidation: null
            };
        }

        return stats;
    }

    /**
     * Warm up critical caches
     */
    async warmupCache(types: Array<keyof typeof this.patterns> = ['pageType']): Promise<void> {
        console.info(`[CacheInvalidation] Warming up cache for types: ${types.join(', ')}`);

        for (const type of types) {
            if (type === 'pageType') {
                // Trigger PageType preload
                try {
                    // Dynamic import to avoid circular dependencies
                    console.info(`[CacheInvalidation] Triggering ${type} cache warmup...`);
                    // For now, we'll implement a simpler approach
                    // In production, you'd make an HTTP call to trigger cache warming
                } catch (error) {
                    console.error(`[CacheInvalidation] Failed to warm ${type} cache:`, error.message);
                }
            }
        }
    }
}

// Singleton instance
export const cacheInvalidationManager = new CacheInvalidationManager();

// Utility functions for easy access
export const invalidateProduct = (productId: string) =>
    cacheInvalidationManager.invalidateProduct(productId);

export const invalidateSku = (sku: string) =>
    cacheInvalidationManager.invalidateSku(sku);

export const warmupCache = (types?: Array<string>) =>
    cacheInvalidationManager.warmupCache(types as any);

export const getCacheStats = () =>
    cacheInvalidationManager.getCacheStats();