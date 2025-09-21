import Logger from '../../../utils/shared/core/Logger';
import { PageTypeItem, GroupedPageTypeData, IndexedPageTypeData, MemoryStats } from '../types/PageTypeInterfaces';

/**
 * Handles in-memory caching operations for PageType data
 * Provides fast lookup with memory management and monitoring
 */
export class PageTypeMemoryService {
    private static inMemoryCache: { [type: string]: IndexedPageTypeData } = {};
    private static cacheLoaded = false;
    private static cacheLoadTime = 0;
    private static readonly MAX_MEMORY_MB = parseInt(process.env.PAGETYPE_CACHE_MAX_MEMORY_MB || '100', 10);

    /**
     * Initialize in-memory cache from grouped data
     */
    static loadFromGroupedData(groupedData: GroupedPageTypeData): void {
        const startTime = Date.now();

        try {
            // Clear existing cache
            this.clearInMemoryCache();

            // Convert grouped data to indexed format for fast lookups
            for (const [type, items] of Object.entries(groupedData)) {
                const indexed: IndexedPageTypeData = {};

                items.forEach(item => {
                    indexed[item.key] = item;
                });

                this.inMemoryCache[type] = indexed;
            }

            this.cacheLoaded = true;
            this.cacheLoadTime = Date.now() - startTime;

            const stats = this.getMemoryStats();
            Logger.info(`[PageTypeMemoryService] In-memory cache loaded successfully`, {
                types: Object.keys(groupedData).length,
                totalRecords: Object.values(groupedData).reduce((sum, items) => sum + items.length, 0),
                memorySizeMB: stats.cacheUsageMB,
                loadTimeMs: this.cacheLoadTime
            });

        } catch (error) {
            Logger.error('[PageTypeMemoryService] Failed to load in-memory cache:', error);
            this.cacheLoaded = false;
            throw error;
        }
    }

    /**
     * Get a single item by key and type
     */
    static getItem(type: string, key: string): PageTypeItem | null {
        try {
            if (!this.cacheLoaded || !this.inMemoryCache[type]) {
                return null;
            }

            return this.inMemoryCache[type][key] || null;
        } catch (error) {
            Logger.error(`[PageTypeMemoryService] Failed to get item:`, { type, key, error });
            return null;
        }
    }

    /**
     * Get all items for a specific type
     */
    static getItemsByType(type: string): PageTypeItem[] {
        try {
            if (!this.cacheLoaded || !this.inMemoryCache[type]) {
                return [];
            }

            return Object.values(this.inMemoryCache[type]);
        } catch (error) {
            Logger.error(`[PageTypeMemoryService] Failed to get items by type:`, { type, error });
            return [];
        }
    }

    /**
     * Get indexed data for a specific type
     */
    static getIndexedData(type: string): IndexedPageTypeData | null {
        try {
            if (!this.cacheLoaded) {
                return null;
            }

            return this.inMemoryCache[type] || null;
        } catch (error) {
            Logger.error(`[PageTypeMemoryService] Failed to get indexed data:`, { type, error });
            return null;
        }
    }

    /**
     * Check if cache is loaded and healthy
     */
    static isCacheReady(): boolean {
        return this.cacheLoaded && Object.keys(this.inMemoryCache).length > 0;
    }

    /**
     * Get cache statistics
     */
    static getCacheInfo(): {
        isLoaded: boolean;
        loadTime: number;
        typesCount: number;
        totalRecords: number;
    } {
        const totalRecords = Object.values(this.inMemoryCache)
            .reduce((sum, typeData) => sum + Object.keys(typeData).length, 0);

        return {
            isLoaded: this.cacheLoaded,
            loadTime: this.cacheLoadTime,
            typesCount: Object.keys(this.inMemoryCache).length,
            totalRecords
        };
    }

    /**
     * Get memory usage statistics
     */
    static getMemoryStats(): MemoryStats {
        try {
            let totalSize = 0;
            const typesLoaded = Object.keys(this.inMemoryCache);
            let recordCount = 0;

            for (const type in this.inMemoryCache) {
                const typeRecordCount = Object.keys(this.inMemoryCache[type]).length;
                recordCount += typeRecordCount;

                // More accurate estimate:
                // - Each key: ~30 chars avg = 60 bytes (UTF-16)
                // - Each record: ~150 chars avg = 300 bytes
                // - Object overhead: ~50 bytes per record
                totalSize += typeRecordCount * 410; // bytes per record
            }

            const cacheUsageMB = Math.round(totalSize / 1024 / 1024); // Convert to MB
            const processUsageMB = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);

            return {
                cacheUsageMB,
                processUsageMB,
                recordCount,
                typesLoaded
            };
        } catch (error) {
            Logger.error('[PageTypeMemoryService] Failed to get memory stats:', error);
            return {
                cacheUsageMB: 0,
                processUsageMB: 0,
                recordCount: 0,
                typesLoaded: []
            };
        }
    }

    /**
     * Check if memory usage is within limits
     */
    static isMemoryUsageHealthy(): boolean {
        const stats = this.getMemoryStats();
        return stats.cacheUsageMB <= this.MAX_MEMORY_MB;
    }

    /**
     * Clear all in-memory cache
     */
    static clearInMemoryCache(): void {
        try {
            const beforeStats = this.getMemoryStats();

            this.inMemoryCache = {};
            this.cacheLoaded = false;
            this.cacheLoadTime = 0;

            // Force garbage collection if available
            if (global.gc) {
                global.gc();
            }

            const afterStats = this.getMemoryStats();

            Logger.info('[PageTypeMemoryService] In-memory cache cleared', {
                beforeMemoryMB: beforeStats.cacheUsageMB,
                afterMemoryMB: afterStats.cacheUsageMB,
                recordsCleared: beforeStats.recordCount
            });

        } catch (error) {
            Logger.error('[PageTypeMemoryService] Failed to clear in-memory cache:', error);
        }
    }

    /**
     * Update a single item in cache
     */
    static updateItem(type: string, key: string, item: PageTypeItem): boolean {
        try {
            if (!this.cacheLoaded) {
                return false;
            }

            if (!this.inMemoryCache[type]) {
                this.inMemoryCache[type] = {};
            }

            this.inMemoryCache[type][key] = item;

            Logger.debug(`[PageTypeMemoryService] Updated item in cache:`, { type, key });
            return true;

        } catch (error) {
            Logger.error(`[PageTypeMemoryService] Failed to update item:`, { type, key, error });
            return false;
        }
    }

    /**
     * Remove a single item from cache
     */
    static removeItem(type: string, key: string): boolean {
        try {
            if (!this.cacheLoaded || !this.inMemoryCache[type]) {
                return false;
            }

            if (this.inMemoryCache[type][key]) {
                delete this.inMemoryCache[type][key];
                Logger.debug(`[PageTypeMemoryService] Removed item from cache:`, { type, key });
                return true;
            }

            return false;

        } catch (error) {
            Logger.error(`[PageTypeMemoryService] Failed to remove item:`, { type, key, error });
            return false;
        }
    }

    /**
     * Search items by criteria
     */
    static searchItems(criteria: {
        type?: string;
        make_id?: number;
        value?: string;
        partial?: boolean;
    }): PageTypeItem[] {
        try {
            if (!this.cacheLoaded) {
                return [];
            }

            const results: PageTypeItem[] = [];
            const typesToSearch = criteria.type ? [criteria.type] : Object.keys(this.inMemoryCache);

            for (const type of typesToSearch) {
                if (!this.inMemoryCache[type]) continue;

                for (const item of Object.values(this.inMemoryCache[type])) {
                    let matches = true;

                    // Check make_id if specified
                    if (criteria.make_id !== undefined && item.make_id !== criteria.make_id) {
                        matches = false;
                    }

                    // Check value if specified
                    if (criteria.value && matches) {
                        if (criteria.partial) {
                            matches = item.value.toLowerCase().includes(criteria.value.toLowerCase());
                        } else {
                            matches = item.value.toLowerCase() === criteria.value.toLowerCase();
                        }
                    }

                    if (matches) {
                        results.push(item);
                    }
                }
            }

            return results;

        } catch (error) {
            Logger.error('[PageTypeMemoryService] Failed to search items:', { criteria, error });
            return [];
        }
    }

    /**
     * Get available types in cache
     */
    static getAvailableTypes(): string[] {
        return Object.keys(this.inMemoryCache);
    }

    /**
     * Get item count for a specific type
     */
    static getItemCount(type: string): number {
        if (!this.cacheLoaded || !this.inMemoryCache[type]) {
            return 0;
        }

        return Object.keys(this.inMemoryCache[type]).length;
    }

    /**
     * Validate cache integrity
     */
    static validateCacheIntegrity(): {
        isValid: boolean;
        errors: string[];
        summary: {
            totalTypes: number;
            totalItems: number;
            memoryUsageMB: number;
        };
    } {
        const errors: string[] = [];
        let totalItems = 0;

        try {
            // Check if cache is loaded
            if (!this.cacheLoaded) {
                errors.push('Cache is not loaded');
            }

            // Check each type for data integrity
            for (const [type, typeData] of Object.entries(this.inMemoryCache)) {
                const itemCount = Object.keys(typeData).length;
                totalItems += itemCount;

                if (itemCount === 0) {
                    errors.push(`Type '${type}' has no items`);
                }

                // Validate sample items
                const sampleItems = Object.values(typeData).slice(0, 5);
                for (const item of sampleItems) {
                    if (!item.id || !item.key || !item.value || !item.type) {
                        errors.push(`Type '${type}' has malformed items`);
                        break;
                    }
                }
            }

            // Check memory usage
            const stats = this.getMemoryStats();
            if (stats.cacheUsageMB > this.MAX_MEMORY_MB) {
                errors.push(`Memory usage (${stats.cacheUsageMB}MB) exceeds limit (${this.MAX_MEMORY_MB}MB)`);
            }

            return {
                isValid: errors.length === 0,
                errors,
                summary: {
                    totalTypes: Object.keys(this.inMemoryCache).length,
                    totalItems,
                    memoryUsageMB: stats.cacheUsageMB
                }
            };

        } catch (error) {
            errors.push(`Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);

            return {
                isValid: false,
                errors,
                summary: {
                    totalTypes: 0,
                    totalItems: 0,
                    memoryUsageMB: 0
                }
            };
        }
    }
}