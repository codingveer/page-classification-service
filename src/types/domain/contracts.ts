/**
 * Domain Service and Repository Contract Types
 * Centralized interface definitions for domain contracts
 */

import { ProductMappingConfiguration, CatalogProduct, ProductSearchFilter } from './entities';

// Repository Contracts
export interface BaseRepository<TEntity, TId = string> {
    findById(id: TId): Promise<TEntity | null>;
    findAll(): Promise<TEntity[]>;
    save(entity: TEntity): Promise<TEntity>;
    update(id: TId, entity: Partial<TEntity>): Promise<TEntity | null>;
    delete(id: TId): Promise<boolean>;
}

export interface CacheableRepository<TEntity, TId = string> extends BaseRepository<TEntity, TId> {
    findByIdCached(id: TId, ttl?: number): Promise<TEntity | null>;
    invalidateCache(id: TId): Promise<void>;
    clearCache(): Promise<void>;
}

export interface ProductCatalogRepository extends BaseRepository<CatalogProduct> {
    findByCategory(category: string): Promise<CatalogProduct[]>;
    findBySku(sku: string): Promise<CatalogProduct | null>;
    findByMake(make: string): Promise<CatalogProduct[]>;
    search(query: string, filters?: ProductSearchFilter): Promise<CatalogProduct[]>;
}

export interface ProductMappingRepository<T = ProductMappingConfiguration> extends BaseRepository<T> {
    getConfiguration(key: string): Promise<T | null>;
    setConfiguration(key: string, value: T): Promise<void>;
    getAllConfigurations(): Promise<Record<string, T>>;
    validateConfiguration(config: T): boolean;
    batchInsert?(entities: T[]): Promise<void>;
    findBySku?(sku: string): Promise<T[]>;
    getStats?(): Promise<any>;
}

// Service Contracts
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
export type Repository<T, ID = string> = BaseRepository<T, ID>;
export type CacheRepository<T, ID = string> = CacheableRepository<T, ID>;
export type ProductRepository = ProductCatalogRepository;
export type ConfigurationRepository<T> = ProductMappingRepository<T>;
export type CacheService = ProductCacheService;
export type LoggerService = ProductAggregatorLogger;
export type MonitoringService = CatalogMonitoringService;
export type ValidationService<T> = CatalogValidationService<T>;
export type ValidationResult = CatalogValidationResult;
export type ValidationError = CatalogValidationError;
export type ConfigurationService = ProductConfigurationService;