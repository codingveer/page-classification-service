/**
 * Centralized Type Definitions
 *
 * This file provides centralized access to all type definitions used throughout
 * the Product Aggregator Service. Types are organized by architectural layer:
 * - Domain: Core business entities and contracts
 * - Application: Service layer interfaces and types
 * - Infrastructure: Technical implementation types
 * - Modules: Feature-specific types
 *
 * Usage Examples:
 * import { ProductMappingConfiguration, CatalogProduct } from '@/types';
 * import { ProductCacheService, BaseRepository } from '@/types';
 * import { MappingStatistics, CacheStats } from '@/types';
 */

// Domain Layer Types (specific exports to avoid conflicts)
export * from './domain/entities';
export {
    BaseRepository,
    CacheableRepository,
    ProductCatalogRepository,
    ProductMappingRepository,
    ProductCacheService,
    ProductAggregatorLogger,
    CatalogMonitoringService,
    CatalogValidationService,
    ProductConfigurationService,
    CatalogValidationResult,
    CatalogValidationError,
    // Aliases
    Repository,
    CacheRepository,
    ProductRepository,
    ConfigurationRepository,
    CacheService,
    LoggerService,
    MonitoringService,
    ValidationService,
    ConfigurationService
} from './domain/contracts';

// Application Layer Types
export * from './application';

// Infrastructure Layer Types
export * from './infrastructure';

// Module-Specific Types
export * from './modules';

// Common utility types can be added here
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type AsyncResult<T> = Promise<T>;
export type StringMap<T = any> = Record<string, T>;
export type NumberMap<T = any> = Record<number, T>;

// Common error types
export interface ApiError {
    code: string;
    message: string;
    details?: any;
    timestamp?: Date;
}

export interface CommonValidationError {
    field: string;
    message: string;
    value?: any;
}

// Pagination types
export interface PaginationParams {
    page?: number;
    limit?: number;
    offset?: number;
}

export interface PaginatedResult<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

// Generic response wrapper
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: ApiError;
    metadata?: {
        timestamp: Date;
        version: string;
        requestId?: string;
    };
}