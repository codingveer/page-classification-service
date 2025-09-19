/**
 * Service contracts for the Product Catalog Aggregation domain
 * These interfaces define the service layer contracts and abstractions
 */

export interface ProductCacheService {
    get<T>(key: string): Promise<T | null>;
    set<T>(key: string, value: T, ttl?: number): Promise<void>;
    delete(key: string): Promise<void>;
    del?(key: string): Promise<void>; // Backward compatibility
    clear(): Promise<void>;
    exists(key: string): Promise<boolean>;
    ttl?(key: string): Promise<number>;
    getStats?(): Promise<any>;
}

export interface ProductAggregatorLogger {
    debug(message: string, meta?: any): void;
    info(message: string, meta?: any): void;
    warn(message: string, meta?: any): void;
    error(message: string, meta?: any): void;
    performance(message: string, duration: number, meta?: any): void;
}

export interface CatalogMonitoringService {
    recordMetric(name: string, value: number, tags?: Record<string, string>): void;
    incrementCounter(name: string, tags?: Record<string, string>): void;
    recordTimer(name: string, duration: number, tags?: Record<string, string>): void;
    recordGauge(name: string, value: number, tags?: Record<string, string>): void;
}

export interface CatalogValidationService<T> {
    validate(data: T): CatalogValidationResult;
    validateAsync(data: T): Promise<CatalogValidationResult>;
}

export interface CatalogValidationResult {
    isValid: boolean;
    errors: CatalogValidationError[];
}

export interface CatalogValidationError {
    field: string;
    message: string;
    code: string;
}

export interface ProductConfigurationService {
    get<T>(key: string, defaultValue?: T): T;
    getAsync<T>(key: string, defaultValue?: T): Promise<T>;
    set<T>(key: string, value: T): void;
    reload(): Promise<void>;
}

// Type aliases for backward compatibility during transition
export type CacheService = ProductCacheService;
export type LoggerService = ProductAggregatorLogger;
export type MonitoringService = CatalogMonitoringService;
export type ValidationService<T> = CatalogValidationService<T>;
export type ValidationResult = CatalogValidationResult;
export type ValidationError = CatalogValidationError;
export type ConfigurationService = ProductConfigurationService;