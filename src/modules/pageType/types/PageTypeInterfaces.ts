/**
 * Core PageType interfaces extracted from the original preload service
 */

export interface PageTypeItem {
    id: number;
    value: string;
    type: string;
    key: string;
    make_key?: string;
    make_id?: number;
    cylinder?: string;
    liter?: string;
}

export interface GroupedPageTypeData {
    [type: string]: PageTypeItem[];
}

export interface IndexedPageTypeData {
    [key: string]: PageTypeItem;
}

/**
 * Memory monitoring interfaces
 */
export interface MemoryStats {
    cacheUsageMB: number;
    processUsageMB: number;
    recordCount: number;
    typesLoaded: string[];
}

export interface CacheStatistics {
    totalKeys: number;
    populatedTypes: string[];
    missingTypes: string[];
    cacheLoadTime: number;
    lastRepopulationTime: number;
}

/**
 * Service configuration interfaces
 */
export interface PageTypeCacheConfig {
    prefix: string;
    ttl: number;
    version: string;
    maxMemoryMB: number;
    memoryCheckInterval: number;
}

export interface PageTypeServiceOptions {
    enableMemoryMonitoring?: boolean;
    enableLogging?: boolean;
    maxRetries?: number;
    retryDelay?: number;
}

/**
 * Database query interfaces
 */
export interface PageTypeQueryResult {
    data: PageTypeItem[];
    totalCount: number;
    queryTime: number;
}

export interface PageTypeFilter {
    type?: string;
    make_id?: number;
    active?: boolean;
}

/**
 * Cache operation result interfaces
 */
export interface CacheOperationResult {
    success: boolean;
    operation: string;
    type: string;
    recordCount?: number;
    error?: string;
    duration?: number;
}

export interface BulkCacheResult {
    successful: CacheOperationResult[];
    failed: CacheOperationResult[];
    totalProcessed: number;
    totalDuration: number;
}