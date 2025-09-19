import { ProductCacheService, ProductAggregatorLogger, CacheEntry, CacheStats } from '../../types';

/**
 * Production-ready caching service with multi-layer support
 * Combines in-memory L1 cache with Redis L2 cache for optimal performance
 */
export class ProductionCacheService implements ProductCacheService {
    private memoryCache = new Map<string, CacheEntry>();
    private readonly MEMORY_MAX_SIZE = 1000; // L1 cache max entries
    private readonly MEMORY_TTL = 300; // 5 minutes in memory
    private readonly DEFAULT_TTL = 3600; // 1 hour default

    constructor(
        private redisCache: ProductCacheService,
        private logger: ProductAggregatorLogger
    ) {
        // Clean expired memory cache entries every minute
        setInterval(() => this.cleanExpiredMemoryEntries(), 60000);
    }

    async get<T>(key: string): Promise<T | null> {
        try {
            // L1 Cache - Check memory first
            const memoryEntry = this.memoryCache.get(key);
            if (memoryEntry && !this.isExpired(memoryEntry)) {
                this.logger.debug('L1 cache hit', { key });
                return memoryEntry.value as T;
            }

            // L2 Cache - Check Redis
            const redisValue = await this.redisCache.get<T>(key);
            if (redisValue !== null) {
                this.logger.debug('L2 cache hit', { key });

                // Store in L1 cache for faster future access
                this.setMemoryCache(key, redisValue, this.MEMORY_TTL);
                return redisValue;
            }

            this.logger.debug('Cache miss', { key });
            return null;

        } catch (error) {
            this.logger.error('Cache get error', { key, error: error instanceof Error ? error.message : 'Unknown error' });
            // Fallback to Redis only if memory cache fails
            try {
                return await this.redisCache.get<T>(key);
            } catch (redisError) {
                this.logger.error('Redis cache get error', { key, error: redisError instanceof Error ? redisError.message : 'Unknown error' });
                return null;
            }
        }
    }

    async set<T>(key: string, value: T, ttl: number = this.DEFAULT_TTL): Promise<void> {
        try {
            // Set in both L1 and L2 caches
            const memoryTtl = Math.min(ttl, this.MEMORY_TTL);
            this.setMemoryCache(key, value, memoryTtl);

            await this.redisCache.set(key, value, ttl);

            this.logger.debug('Cache set successful', {
                key,
                ttl,
                memoryTtl,
                memoryCacheSize: this.memoryCache.size
            });

        } catch (error) {
            this.logger.error('Cache set error', { key, ttl, error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    async delete(key: string): Promise<void> {
        try {
            // Remove from both caches
            this.memoryCache.delete(key);
            if (this.redisCache.delete) {
                await this.redisCache.delete(key);
            } else if (this.redisCache.del) {
                await this.redisCache.del(key);
            }

            this.logger.debug('Cache delete successful', { key });

        } catch (error) {
            this.logger.error('Cache delete error', { key, error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    async del(key: string): Promise<void> {
        return this.delete(key);
    }

    async ttl(key: string): Promise<number> {
        try {
            if (this.redisCache.ttl) {
                return await this.redisCache.ttl(key);
            }
            return -1;
        } catch (error) {
            this.logger.error('TTL check error', { key, error: error instanceof Error ? error.message : 'Unknown error' });
            return -1;
        }
    }


    async clear(): Promise<void> {
        try {
            // Clear both caches
            this.memoryCache.clear();
            await this.redisCache.clear();

            this.logger.info('Cache cleared successfully');

        } catch (error) {
            this.logger.error('Cache clear error', { error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    async exists(key: string): Promise<boolean> {
        try {
            // Check L1 cache first
            const memoryEntry = this.memoryCache.get(key);
            if (memoryEntry && !this.isExpired(memoryEntry)) {
                return true;
            }

            // Check L2 cache
            return await this.redisCache.exists(key);

        } catch (error) {
            this.logger.error('Cache exists check error', { key, error: error instanceof Error ? error.message : 'Unknown error' });
            return false;
        }
    }

    async getStats(): Promise<CacheStats> {
        try {
            const redisStats = await this.redisCache.getStats();

            const memoryStats = {
                entries: this.memoryCache.size,
                maxSize: this.MEMORY_MAX_SIZE,
                hitRate: 0, // Would need to implement hit/miss tracking
                avgTtl: this.calculateAverageMemoryTtl()
            };

            return {
                l1Cache: memoryStats,
                l2Cache: redisStats,
                totalEntries: memoryStats.entries + (redisStats?.entries || 0)
            };

        } catch (error) {
            this.logger.error('Failed to get cache stats', { error: error instanceof Error ? error.message : 'Unknown error' });
            return {
                l1Cache: {
                    entries: this.memoryCache.size,
                    maxSize: this.MEMORY_MAX_SIZE,
                    hitRate: 0,
                    avgTtl: 0
                },
                l2Cache: {},
                totalEntries: this.memoryCache.size
            };
        }
    }

    /**
     * Warm up cache with frequently accessed data
     */
    async warmUp(data: Array<{ key: string; value: any; ttl?: number }>): Promise<void> {
        this.logger.info('Starting cache warm-up', { itemCount: data.length });

        const promises = data.map(async ({ key, value, ttl }) => {
            try {
                await this.set(key, value, ttl);
            } catch (error) {
                this.logger.warn('Failed to warm up cache entry', { key, error: error instanceof Error ? error.message : 'Unknown error' });
            }
        });

        await Promise.allSettled(promises);
        this.logger.info('Cache warm-up completed');
    }

    /**
     * Bulk set operation for efficient batch caching
     */
    async setMultiple<T>(entries: Array<{ key: string; value: T; ttl?: number }>): Promise<void> {
        const promises = entries.map(({ key, value, ttl }) =>
            this.set(key, value, ttl).catch(error =>
                this.logger.warn('Bulk set failed for key', { key, error: error instanceof Error ? error.message : 'Unknown error' })
            )
        );

        await Promise.allSettled(promises);
        this.logger.debug('Bulk cache set completed', { count: entries.length });
    }

    /**
     * Bulk get operation for efficient batch retrieval
     */
    async getMultiple<T>(keys: string[]): Promise<Map<string, T | null>> {
        const results = new Map<string, T | null>();

        const promises = keys.map(async (key) => {
            try {
                const value = await this.get<T>(key);
                results.set(key, value);
            } catch (error) {
                this.logger.warn('Bulk get failed for key', { key, error: error instanceof Error ? error.message : 'Unknown error' });
                results.set(key, null);
            }
        });

        await Promise.allSettled(promises);
        return results;
    }

    /**
     * Pattern-based cache invalidation
     */
    async invalidatePattern(pattern: string): Promise<number> {
        try {
            let invalidatedCount = 0;

            // Invalidate from memory cache
            const memoryKeys = Array.from(this.memoryCache.keys());
            const regex = new RegExp(pattern.replace(/\*/g, '.*'));

            for (const key of memoryKeys) {
                if (regex.test(key)) {
                    this.memoryCache.delete(key);
                    invalidatedCount++;
                }
            }

            // Invalidate from Redis cache if it supports pattern invalidation
            if (typeof (this.redisCache as any).invalidatePattern === 'function') {
                const redisCount = await (this.redisCache as any).invalidatePattern(pattern);
                invalidatedCount += redisCount || 0;
            }

            this.logger.info('Pattern invalidation completed', {
                pattern,
                invalidatedCount
            });

            return invalidatedCount;

        } catch (error) {
            this.logger.error('Pattern invalidation failed', { pattern, error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    /**
     * Private helper methods
     */
    private setMemoryCache<T>(key: string, value: T, ttl: number): void {
        // Implement LRU eviction if cache is full
        if (this.memoryCache.size >= this.MEMORY_MAX_SIZE) {
            this.evictLeastRecentlyUsed();
        }

        this.memoryCache.set(key, {
            value,
            expiresAt: Date.now() + (ttl * 1000),
            lastAccessed: Date.now()
        });
    }

    private isExpired(entry: CacheEntry): boolean {
        return Date.now() > entry.expiresAt;
    }

    private evictLeastRecentlyUsed(): void {
        let oldestKey = '';
        let oldestTime = Date.now();

        for (const [key, entry] of this.memoryCache.entries()) {
            if (entry.lastAccessed < oldestTime) {
                oldestTime = entry.lastAccessed;
                oldestKey = key;
            }
        }

        if (oldestKey) {
            this.memoryCache.delete(oldestKey);
            this.logger.debug('Evicted LRU entry', { key: oldestKey });
        }
    }

    private cleanExpiredMemoryEntries(): void {
        const now = Date.now();
        let cleanedCount = 0;

        for (const [key, entry] of this.memoryCache.entries()) {
            if (now > entry.expiresAt) {
                this.memoryCache.delete(key);
                cleanedCount++;
            }
        }

        if (cleanedCount > 0) {
            this.logger.debug('Cleaned expired memory entries', {
                cleanedCount,
                remainingEntries: this.memoryCache.size
            });
        }
    }

    private calculateAverageMemoryTtl(): number {
        if (this.memoryCache.size === 0) return 0;

        const now = Date.now();
        let totalTtl = 0;

        for (const entry of this.memoryCache.values()) {
            const remainingTtl = Math.max(0, entry.expiresAt - now);
            totalTtl += remainingTtl;
        }

        return Math.round(totalTtl / this.memoryCache.size / 1000); // Convert to seconds
    }
}

// Type definitions moved to src/types/infrastructure/caching.ts for centralized management