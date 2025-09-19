/**
 * Product Aggregator Service Registrar
 * Handles the registration of all services in the dependency injection container
 * Configures the entire product catalog aggregation service dependency graph
 */

import { productAggregatorContainer, ServiceLifecycle } from './ServiceContainer';
import { PRODUCT_CATALOG_SERVICE_IDENTIFIERS, SERVICE_KEYS } from './ServiceIdentifiers';
import { ProductAggregatorLogger } from '../observability/ProductAggregatorLogger';
import { RedisProductCacheService } from '../caching/RedisProductCacheService';
import { ProductCatalogMappingService } from '../../application/services/ProductCatalogMappingService';
import { InMemoryProductMappingRepository } from '../persistence/InMemoryProductMappingRepository';
import {
    ProductCacheService,
    ProductAggregatorLogger as IProductAggregatorLogger
} from '../../domain/contracts/ServiceContracts';
import { ProductMappingRepository } from '../../domain/contracts/RepositoryContracts';
import { ProductMappingConfiguration } from '../../domain/entities/ProductCatalogEntities';

export function registerProductCatalogServices(): void {
    // Register core infrastructure services
    productAggregatorContainer.registerSingleton(
        PRODUCT_CATALOG_SERVICE_IDENTIFIERS.PRODUCT_AGGREGATOR_LOGGER,
        () => new ProductAggregatorLogger()
    );

    productAggregatorContainer.registerSingleton(
        PRODUCT_CATALOG_SERVICE_IDENTIFIERS.PRODUCT_CACHE_SERVICE,
        () => new RedisProductCacheService()
    );

    productAggregatorContainer.registerSingleton(
        PRODUCT_CATALOG_SERVICE_IDENTIFIERS.PRODUCT_MAPPING_REPOSITORY,
        () => new InMemoryProductMappingRepository()
    );

    // Register application services
    productAggregatorContainer.registerSingleton(
        PRODUCT_CATALOG_SERVICE_IDENTIFIERS.PRODUCT_CATALOG_MAPPING_SERVICE,
        () => {
            const mappingRepository = productAggregatorContainer.resolveService<ProductMappingRepository<ProductMappingConfiguration>>(
                PRODUCT_CATALOG_SERVICE_IDENTIFIERS.PRODUCT_MAPPING_REPOSITORY
            );
            const cacheService = productAggregatorContainer.resolveService<ProductCacheService>(
                PRODUCT_CATALOG_SERVICE_IDENTIFIERS.PRODUCT_CACHE_SERVICE
            );
            const logger = productAggregatorContainer.resolveService<IProductAggregatorLogger>(
                PRODUCT_CATALOG_SERVICE_IDENTIFIERS.PRODUCT_AGGREGATOR_LOGGER
            );

            return new ProductCatalogMappingService(mappingRepository, cacheService, logger);
        }
    );
}

export function getProductCatalogService<TService>(identifier: symbol): TService {
    return productAggregatorContainer.resolveService<TService>(identifier);
}

// Backward compatibility functions
export function registerServices(): void {
    registerProductCatalogServices();
}

export function getService<T>(key: symbol): T {
    return productAggregatorContainer.resolve<T>(key);
}

// Re-export container for direct access if needed
export { productAggregatorContainer };