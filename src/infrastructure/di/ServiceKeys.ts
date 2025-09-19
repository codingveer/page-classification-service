export const SERVICE_KEYS = {
    // Core Services
    LOGGER: Symbol('LoggerService'),
    CACHE: Symbol('CacheService'),
    MONITORING: Symbol('MonitoringService'),
    CONFIGURATION: Symbol('ConfigurationService'),

    // Repositories
    PRODUCT_REPOSITORY: Symbol('ProductRepository'),
    CONFIGURATION_REPOSITORY: Symbol('ConfigurationRepository'),

    // Services
    PRODUCT_MAPPING_SERVICE: Symbol('ProductMappingService'),
    VALIDATION_SERVICE: Symbol('ValidationService'),

    // Database
    DATABASE_CONNECTION: Symbol('DatabaseConnection'),
    REDIS_CONNECTION: Symbol('RedisConnection'),
} as const;

export type ServiceKeys = typeof SERVICE_KEYS[keyof typeof SERVICE_KEYS];