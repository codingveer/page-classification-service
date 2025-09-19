import { container, ServiceLifetime } from './Container';
import { SERVICE_KEYS } from './ServiceKeys';
import { LoggerService } from '../logging/LoggerService';
import { RedisCacheService } from '../cache/RedisCacheService';
import { ProductMappingService } from '../../application/services/ProductMappingService';
import { MockConfigurationRepository } from '../repositories/MockConfigurationRepository';
import { CacheService, LoggerService as ILoggerService } from '../../domain/interfaces/Service';

export function registerServices(): void {
    // Register core services
    container.registerSingleton(SERVICE_KEYS.LOGGER, () => new LoggerService());
    container.registerSingleton(SERVICE_KEYS.CACHE, () => new RedisCacheService());
    container.registerSingleton(SERVICE_KEYS.CONFIGURATION_REPOSITORY, () => new MockConfigurationRepository());

    // Register application services
    container.registerSingleton(SERVICE_KEYS.PRODUCT_MAPPING_SERVICE, () => {
        const configRepository = container.resolve<MockConfigurationRepository>(SERVICE_KEYS.CONFIGURATION_REPOSITORY);
        const cacheService = container.resolve<CacheService>(SERVICE_KEYS.CACHE);
        const logger = container.resolve<ILoggerService>(SERVICE_KEYS.LOGGER);

        return new ProductMappingService(configRepository, cacheService, logger);
    });
}

export function getService<T>(key: symbol): T {
    return container.resolve<T>(key);
}