/**
 * PageType Module Types
 * Centralized type definitions for PageType functionality
 */

// Database and Data Service Types
export interface DatabaseStats {
    totalRecords: number;
    typeBreakdown: { [type: string]: number };
    availableTypes: string[];
}

export interface PageTypeSearchParams {
    type?: string;
    value?: string;
    key?: string;
    make_id?: number;
    page?: number;
    limit?: number;
}

export interface PageTypeSearchResult {
    items: any[]; // PageTypeItem[] - avoiding circular dependency
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface DataValidationResult {
    isValid: boolean;
    hasData: boolean;
    recordCount: number;
    errors: string[];
}

export interface DataFreshness {
    lastModified: Date;
    recordCount: number;
    isStale: boolean;
    cacheRecommendation: 'aggressive' | 'moderate' | 'minimal';
}

// Monitoring Types
export interface HealthCheckResult {
    timestamp: Date;
    isHealthy: boolean;
    duration: number;
    cache: CacheHealthCheck;
    memory: MemoryHealthCheck;
    database: DatabaseHealthCheck;
    alerts: string[];
}

export interface CacheHealthCheck {
    isHealthy: boolean;
    metadata?: any; // CacheMetadata
    recordCount?: number;
    lastPopulated?: Date;
    memoryUsage?: number;
    error?: string;
}

export interface MemoryHealthCheck {
    isHealthy: boolean;
    stats?: any; // MemoryCacheStats
    efficiency?: any;
    utilizationPercent?: number;
    error?: string;
}

export interface DatabaseHealthCheck {
    isHealthy: boolean;
    validation?: any;
    stats?: DatabaseStats;
    recordCount?: number;
    error?: string;
}

export interface PerformanceMetrics {
    uptime: number;
    averageResponseTime: number;
    healthyChecks: number;
    totalChecks: number;
    errorRate: number;
    alerts: string[];
}

export interface SystemStatus {
    timestamp: Date;
    isOperational: boolean;
    healthCheck: HealthCheckResult;
    performance: PerformanceMetrics;
    services: {
        cache: boolean;
        memory: boolean;
        database: boolean;
    };
}