/**
 * Comprehensive TypeScript types for API interfaces
 */

// Base API Response Structure
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    results?: T;
    error?: string;
    message?: string;
    timestamp?: string;
}

// Standard HTTP Response
export interface HttpResponse<T = any> extends ApiResponse<T> {
    statusCode: number;
    headers?: Record<string, string>;
}

// Request Parameters
export interface BaseRequestParams {
    domain?: string;
    site?: string;
    request_url?: string;
}

// PageType API Types
export interface PageTypeRequest extends BaseRequestParams {
    request_url: string;
    site?: string;
}

export interface PageTypeResponse extends ApiResponse {
    results: {
        status_code: number;
        page_type: string;
        attributes: PageTypeAttributes;
    };
}

export interface PageTypeAttributes {
    make?: MakeAttribute;
    model?: ModelAttribute;
    year?: YearAttribute;
    part?: PartAttribute;
    brand?: BrandAttribute;
    category?: CategoryAttribute;
    submodel?: SubmodelAttribute;
    engine?: EngineAttribute;
    sku?: SkuAttribute;
    tlc?: TlcAttribute;
}

export interface MakeAttribute {
    make_id: number;
    make_name: string;
    make: string;
}

export interface ModelAttribute {
    model_id: number;
    model_name: string;
    model: string;
}

export interface YearAttribute {
    year_id: number;
    year_name: string;
    year: string;
}

export interface PartAttribute {
    part_id: number;
    part_name: string;
    part: string;
}

export interface BrandAttribute {
    brand_id: number;
    brand_name: string;
    brand: string;
}

export interface CategoryAttribute {
    category_id: number;
    category_name: string;
    category: string;
    parent_category_name?: string;
    parent_category?: string;
}

export interface SubmodelAttribute {
    submodel_id: number;
    submodel_name: string;
    submodel: string;
}

export interface EngineAttribute {
    engine_id: number;
    engine_name: string;
    engine: string;
}

export interface SkuAttribute {
    sku_id: string;
    sku_name: string;
    sku: string;
}

export interface TlcAttribute {
    tlc_id: number;
    tlc_name: string;
    tlc: string;
}

// Products API Types
export interface ProductRequest extends BaseRequestParams {
    op: 'getProductDetails' | 'getMultipleProducts';
    sku?: string;
    brand?: string;
    productIds?: string;
    fields?: string;
    vehicle?: VehicleInfo;
}

export interface VehicleInfo {
    year?: string;
    make?: string;
    model?: string;
    submodel?: string;
    engine?: string;
}

export interface ProductResponse extends ApiResponse {
    data: {
        products: Product[];
    };
}

export interface Product {
    sku: string;
    brand: string;
    attr?: ProductAttributes;
    description?: string;
    price?: number;
    images?: string[];
    categories?: string[];
    selectedVehicle?: VehicleInfo;
    isKit?: number;
    setKitProductIds?: (string | number)[];
}

export interface ProductAttributes {
    [key: string]: any;
}

// Test Types
export interface TestConfig {
    name: string;
    url: string;
    expectedType?: string;
    expectedAttributes?: Partial<PageTypeAttributes>;
    description?: string;
}

export interface PerformanceMetrics {
    responseTime: number;
    memoryUsage: number;
    throughput: number;
    errorRate: number;
}

export interface BenchmarkResult {
    testName: string;
    metrics: PerformanceMetrics;
    iterations: number;
    success: boolean;
    details?: any;
}

// Cache Types
export interface CacheConfig {
    ttl: number;
    maxSize: number;
    strategy: 'lru' | 'fifo' | 'lfu';
}

export interface CacheMetrics {
    hits: number;
    misses: number;
    hitRatio: number;
    size: number;
    memory: number;
}

// Database Types
export interface DatabaseConfig {
    host: string;
    port: number;
    database: string;
    username?: string;
    password?: string;
    options?: Record<string, any>;
}

export interface QueryResult<T = any> {
    data: T[];
    total: number;
    page?: number;
    limit?: number;
}

// Service Layer Types
export interface ServiceResponse<T = any> {
    success: boolean;
    data?: T;
    error?: ServiceError;
    metadata?: ServiceMetadata;
}

export interface ServiceError {
    code: string;
    message: string;
    details?: any;
    stack?: string;
}

export interface ServiceMetadata {
    duration: number;
    source: 'cache' | 'database' | 'memory';
    timestamp: string;
}

// Validation Types
export interface ValidationRule {
    field: string;
    required: boolean;
    type: 'string' | 'number' | 'boolean' | 'array' | 'object';
    validation?: (value: any) => boolean;
    message?: string;
}

export interface ValidationResult {
    isValid: boolean;
    errors: ValidationError[];
}

export interface ValidationError {
    field: string;
    message: string;
    value?: any;
}

// Logging Types
export interface LogEntry {
    level: 'debug' | 'info' | 'warn' | 'error';
    message: string;
    timestamp: string;
    context?: Record<string, any>;
    error?: Error;
}

export interface Logger {
    debug(message: string, context?: Record<string, any>): void;
    info(message: string, context?: Record<string, any>): void;
    warn(message: string, context?: Record<string, any>): void;
    error(message: string, error?: Error, context?: Record<string, any>): void;
}

// Health Check Types
export interface HealthStatus {
    status: 'healthy' | 'unhealthy' | 'degraded';
    checks: Record<string, ComponentHealth>;
    timestamp: string;
    uptime: number;
}

export interface ComponentHealth {
    status: 'healthy' | 'unhealthy';
    responseTime?: number;
    error?: string;
    metadata?: Record<string, any>;
}

// Configuration Types
export interface AppConfig {
    server: ServerConfig;
    database: DatabaseConfig;
    cache: CacheConfig;
    logging: LoggingConfig;
    features: FeatureFlags;
}

export interface ServerConfig {
    port: number;
    host: string;
    cors: boolean;
    rateLimiting: boolean;
}

export interface LoggingConfig {
    level: string;
    format: 'json' | 'text';
    destination: 'console' | 'file' | 'both';
}

export interface FeatureFlags {
    cacheWarming: boolean;
    performanceMonitoring: boolean;
    detailedLogging: boolean;
    maintenance: boolean;
}

// Error Types
export abstract class DomainError extends Error {
    abstract readonly code: string;
    abstract readonly statusCode: number;
}

export class ValidationError extends DomainError {
    readonly code = 'VALIDATION_ERROR';
    readonly statusCode = 400;
}

export class NotFoundError extends DomainError {
    readonly code = 'NOT_FOUND';
    readonly statusCode = 404;
}

export class CacheError extends DomainError {
    readonly code = 'CACHE_ERROR';
    readonly statusCode = 500;
}

export class DatabaseError extends DomainError {
    readonly code = 'DATABASE_ERROR';
    readonly statusCode = 500;
}

// Utility Types
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type Awaitable<T> = T | Promise<T>;

export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type PickNonNullable<T, K extends keyof T> = Pick<T, K> & {
    [P in K]-?: NonNullable<T[P]>;
};

// Function Types
export type AsyncHandler<T = any, R = any> = (input: T) => Promise<R>;
export type SyncHandler<T = any, R = any> = (input: T) => R;
export type EventHandler<T = any> = (event: T) => void | Promise<void>;

// Generic Repository Pattern
export interface Repository<T, ID = string> {
    findById(id: ID): Promise<T | null>;
    findAll(options?: QueryOptions): Promise<T[]>;
    create(entity: Omit<T, 'id'>): Promise<T>;
    update(id: ID, updates: Partial<T>): Promise<T | null>;
    delete(id: ID): Promise<boolean>;
}

export interface QueryOptions {
    page?: number;
    limit?: number;
    sort?: string;
    order?: 'asc' | 'desc';
    filters?: Record<string, any>;
}

// Factory Pattern Types
export interface Factory<T> {
    create(...args: any[]): T;
}

export interface AsyncFactory<T> {
    create(...args: any[]): Promise<T>;
}

// Strategy Pattern Types
export interface Strategy<T, R> {
    execute(input: T): R;
}

export interface AsyncStrategy<T, R> {
    execute(input: T): Promise<R>;
}