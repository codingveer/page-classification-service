/**
 * Infrastructure Caching Types
 * Centralized type definitions for caching infrastructure
 */

// Cache Entry Structure
export interface CacheEntry {
    value: any;
    expiresAt: number;
    lastAccessed: number;
}

// Cache Statistics
export interface CacheStats {
    l1Cache: {
        entries: number;
        maxSize: number;
        hitRate: number;
        avgTtl: number;
    };
    l2Cache: any;
    totalEntries: number;
}

// Cache Metadata for PageType
export interface CacheMetadata {
    version: string;
    populatedAt: Date;
    totalRecords: number;
    totalCacheKeys: number;
    memorySizeMB: number;
}

// PageType Cache Statistics
export interface PageTypeCacheStats {
    metadata: CacheMetadata;
    redisStats: any;
    isHealthy: boolean;
}

// Memory Cache Statistics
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

// Cache Efficiency Metrics
export interface CacheEfficiencyMetrics {
    isOptimal: boolean;
    utilizationPercent: number;
    recommendation: string;
    avgItemsPerType: number;
}