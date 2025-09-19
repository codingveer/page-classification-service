/**
 * Repository contracts for the Product Catalog Aggregation domain
 * These interfaces define the data access layer contracts
 */

import { CatalogProduct, ProductSearchFilter, ProductMappingConfiguration } from '../entities/ProductCatalogEntities';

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

// Type aliases for backward compatibility during transition
export type Repository<T, ID = string> = BaseRepository<T, ID>;
export type CacheRepository<T, ID = string> = CacheableRepository<T, ID>;
export type ProductRepository = ProductCatalogRepository;
export type ConfigurationRepository<T> = ProductMappingRepository<T>;