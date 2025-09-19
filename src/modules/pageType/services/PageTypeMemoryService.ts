import { ProductAggregatorLogger } from '../../../domain/contracts/ServiceContracts';
import { IndexedPageTypeData, PageTypeItem } from './PageTypeCacheService';

/**
 * In-memory cache service for PageType data
 * Provides ultra-fast access to frequently used PageType data
 */
export class PageTypeMemoryService {
    private inMemoryCache: { [type: string]: IndexedPageTypeData } = {};
    private cacheLoaded = false;
    private cacheLoadTime = 0;
    private readonly MAX_MEMORY_MB: number;
    private memoryCheckInterval?: NodeJS.Timeout;

    constructor(
        private logger: ProductAggregatorLogger,
        maxMemoryMB: number = 100
    ) {
        this.MAX_MEMORY_MB = maxMemoryMB;
        this.startMemoryMonitoring();
    }

    /**
     * Load data into memory cache
     */
    async loadIntoMemory(type: string, data: IndexedPageTypeData): Promise<void> {
        try {
            // Check memory usage before loading
            if (this.getMemoryUsageMB() + this.estimateDataSize(data) > this.MAX_MEMORY_MB) {
                this.logger.warn('Memory limit reached, clearing cache before loading', {
                    type,
                    currentUsage: this.getMemoryUsageMB(),
                    maxLimit: this.MAX_MEMORY_MB
                });
                this.clearMemoryCache();
            }

            this.inMemoryCache[type] = data;
            this.cacheLoadTime = Date.now();

            if (!this.cacheLoaded) {
                this.cacheLoaded = true;
            }

            this.logger.debug('PageType data loaded into memory', {
                type,
                count: Object.keys(data).length,
                memoryUsageMB: this.getMemoryUsageMB()
            });

        } catch (error) {
            this.logger.error('Failed to load PageType data into memory', {
                type,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
    }

    /**
     * Get data from memory cache
     */
    getFromMemory(type: string, key: string): PageTypeItem | null {
        try {
            const typeData = this.inMemoryCache[type];
            if (!typeData) {
                this.logger.debug('Type not found in memory cache', { type });
                return null;
            }

            const item = typeData[key];
            if (!item) {
                this.logger.debug('Key not found in memory cache', { type, key });
                return null;
            }

            this.logger.debug('Memory cache hit', { type, key });
            return item;

        } catch (error) {
            this.logger.error('Failed to get data from memory cache', {
                type,
                key,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            return null;
        }
    }

    /**
     * Check if type exists in memory cache
     */
    hasType(type: string): boolean {
        return this.inMemoryCache.hasOwnProperty(type);
    }

    /**
     * Check if specific key exists in memory cache
     */
    hasKey(type: string, key: string): boolean {
        const typeData = this.inMemoryCache[type];
        return typeData ? typeData.hasOwnProperty(key) : false;
    }

    /**
     * Get all data for a specific type
     */
    getAllForType(type: string): PageTypeItem[] {
        const typeData = this.inMemoryCache[type];
        if (!typeData) {
            return [];
        }

        return Object.values(typeData);
    }

    /**
     * Clear memory cache
     */
    clearMemoryCache(): void {
        const previousSize = this.getMemoryUsageMB();
        this.inMemoryCache = {};
        this.cacheLoaded = false;
        this.cacheLoadTime = 0;

        this.logger.info('Memory cache cleared', {
            previousMemoryUsageMB: previousSize,
            currentMemoryUsageMB: this.getMemoryUsageMB()
        });
    }

    /**
     * Remove specific type from memory cache
     */
    removeType(type: string): void {
        if (this.inMemoryCache[type]) {
            delete this.inMemoryCache[type];

            this.logger.debug('Type removed from memory cache', {
                type,
                memoryUsageMB: this.getMemoryUsageMB()
            });
        }
    }

    /**
     * Get memory cache statistics
     */
    getMemoryStats(): MemoryCacheStats {
        const types = Object.keys(this.inMemoryCache);
        const totalItems = types.reduce((sum, type) => {
            return sum + Object.keys(this.inMemoryCache[type]).length;
        }, 0);

        return {
            isLoaded: this.cacheLoaded,
            loadTime: this.cacheLoadTime,
            types: types,
            typeCount: types.length,
            totalItems,
            memoryUsageMB: this.getMemoryUsageMB(),
            maxMemoryMB: this.MAX_MEMORY_MB,
            memoryUtilization: (this.getMemoryUsageMB() / this.MAX_MEMORY_MB) * 100
        };
    }

    /**
     * Preload multiple types efficiently
     */
    async preloadTypes(data: { [type: string]: IndexedPageTypeData }): Promise<void> {
        this.logger.info('Starting memory cache preload', {
            typeCount: Object.keys(data).length
        });

        // Clear existing cache first
        this.clearMemoryCache();

        // Load each type
        for (const [type, typeData] of Object.entries(data)) {
            await this.loadIntoMemory(type, typeData);
        }

        this.logger.info('Memory cache preload completed', this.getMemoryStats());
    }

    /**
     * Warm up memory cache with frequently accessed data
     */
    async warmUpWithFrequentData(
        frequentTypes: string[],
        dataProvider: (type: string) => Promise<IndexedPageTypeData | null>
    ): Promise<void> {
        this.logger.info('Starting memory cache warm-up', {
            frequentTypes
        });

        for (const type of frequentTypes) {
            try {
                const data = await dataProvider(type);
                if (data) {
                    await this.loadIntoMemory(type, data);
                }
            } catch (error) {
                this.logger.warn('Failed to warm up type', { type, error });
            }
        }

        this.logger.info('Memory cache warm-up completed', this.getMemoryStats());
    }

    /**
     * Private helper methods
     */
    private getMemoryUsageMB(): number {
        try {
            const memoryUsage = process.memoryUsage();
            return Math.round(memoryUsage.heapUsed / 1024 / 1024 * 100) / 100;
        } catch {
            return 0;
        }
    }

    private estimateDataSize(data: IndexedPageTypeData): number {
        try {
            const jsonString = JSON.stringify(data);
            return Math.round(jsonString.length / (1024 * 1024) * 100) / 100;
        } catch {
            return 1; // Fallback estimate
        }
    }

    private startMemoryMonitoring(): void {
        const MEMORY_CHECK_INTERVAL = 30000; // 30 seconds

        this.memoryCheckInterval = setInterval(() => {
            const stats = this.getMemoryStats();

            // Log memory usage if above 80% of limit
            if (stats.memoryUtilization > 80) {
                this.logger.warn('High memory usage detected', {
                    memoryUsageMB: stats.memoryUsageMB,
                    maxMemoryMB: stats.maxMemoryMB,
                    utilization: `${stats.memoryUtilization.toFixed(1)}%`
                });
            }

            // Clear cache if above 95% of limit
            if (stats.memoryUtilization > 95) {
                this.logger.warn('Memory limit exceeded, clearing cache', stats);
                this.clearMemoryCache();
            }

        }, MEMORY_CHECK_INTERVAL);
    }

    /**
     * Cleanup resources
     */
    dispose(): void {
        if (this.memoryCheckInterval) {
            clearInterval(this.memoryCheckInterval);
            this.memoryCheckInterval = undefined;
        }

        this.clearMemoryCache();
        this.logger.info('PageTypeMemoryService disposed');
    }

    /**
     * Search for items matching a pattern
     */
    search(type: string, pattern: string, limit: number = 10): PageTypeItem[] {
        const typeData = this.inMemoryCache[type];
        if (!typeData) {
            return [];
        }

        const regex = new RegExp(pattern, 'i');
        const results: PageTypeItem[] = [];

        for (const item of Object.values(typeData)) {
            if (results.length >= limit) break;

            if (regex.test(item.value) || regex.test(item.key)) {
                results.push(item);
            }
        }

        this.logger.debug('Memory cache search completed', {
            type,
            pattern,
            resultCount: results.length
        });

        return results;
    }

    /**
     * Get cache efficiency metrics
     */
    getEfficiencyMetrics(): CacheEfficiencyMetrics {
        const stats = this.getMemoryStats();

        return {
            isOptimal: stats.memoryUtilization < 80 && stats.memoryUtilization > 20,
            utilizationPercent: stats.memoryUtilization,
            recommendation: this.getRecommendation(stats),
            avgItemsPerType: stats.typeCount > 0 ? Math.round(stats.totalItems / stats.typeCount) : 0
        };
    }

    private getRecommendation(stats: MemoryCacheStats): string {
        if (stats.memoryUtilization > 90) {
            return 'Consider increasing memory limit or reducing cached data';
        } else if (stats.memoryUtilization < 10) {
            return 'Memory limit can be reduced to optimize resource usage';
        } else if (stats.typeCount === 0) {
            return 'Cache is empty, consider preloading frequently accessed data';
        } else {
            return 'Memory usage is optimal';
        }
    }
}

/**
 * Type definitions for memory cache
 */
export interface MemoryCacheStats {
    isLoaded: boolean;
    loadTime: number;
    types: string[];
    typeCount: number;
    totalItems: number;
    memoryUsageMB: number;
    maxMemoryMB: number;
    memoryUtilization: number;
}

export interface CacheEfficiencyMetrics {
    isOptimal: boolean;
    utilizationPercent: number;
    recommendation: string;
    avgItemsPerType: number;
}