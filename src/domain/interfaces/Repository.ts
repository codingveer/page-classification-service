export interface Repository<T, ID = string> {
    findById(id: ID): Promise<T | null>;
    findAll(): Promise<T[]>;
    save(entity: T): Promise<T>;
    update(id: ID, entity: Partial<T>): Promise<T | null>;
    delete(id: ID): Promise<boolean>;
}

export interface CacheRepository<T, ID = string> extends Repository<T, ID> {
    findByIdCached(id: ID, ttl?: number): Promise<T | null>;
    invalidateCache(id: ID): Promise<void>;
    clearCache(): Promise<void>;
}

export interface ProductRepository extends Repository<any> {
    findByCategory(category: string): Promise<any[]>;
    findBySku(sku: string): Promise<any | null>;
    findByMake(make: string): Promise<any[]>;
    search(query: string, filters?: Record<string, any>): Promise<any[]>;
}

export interface ConfigurationRepository<T> {
    getConfiguration(key: string): Promise<T | null>;
    setConfiguration(key: string, value: T): Promise<void>;
    getAllConfigurations(): Promise<Record<string, T>>;
    validateConfiguration(config: T): boolean;
}