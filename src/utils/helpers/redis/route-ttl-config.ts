/**
 * Route-specific TTL configuration for Redis caching
 * TTL values are in seconds
 */

export interface RouteTTLConfig {
    [routePrefix: string]: number;
}

export const ROUTE_TTL_CONFIG: RouteTTLConfig = {
    // pageType: No TTL (persistent cache via CACHE_PERSIST_FOREVER)
    'pageType': 0,  // Will be handled by CACHE_PERSIST_FOREVER logic

    // Product data: 2.5 hours (frequently updated prices, inventory)
    'product': 60 * 60 * 2.5,  // 9000 seconds (2.5 hours)

    // Pages content: 6 hours (semi-static content, SEO data)
    'pages': 60 * 60 * 6,      // 21600 seconds (6 hours)

    // Fitment data: 4 hours (compatibility data, relatively stable)
    'fitment': 60 * 60 * 4,    // 14400 seconds (4 hours)

    // General/other routes: 1 hour (default fallback)
    'general': 60 * 60,        // 3600 seconds (1 hour)
};

/**
 * Get TTL for a specific route prefix
 * @param routePrefix - The route prefix (pageType, product, pages, fitment, general)
 * @returns TTL in seconds, or default TTL if route not found
 */
export const getRouteTTL = (routePrefix: string): number => {
    const ttl = ROUTE_TTL_CONFIG[routePrefix];

    if (ttl === undefined) {
        // Fallback to general route TTL
        return ROUTE_TTL_CONFIG.general;
    }

    return ttl;
};

/**
 * Environment variable overrides for TTL values
 * Format: REDIS_TTL_<ROUTE_PREFIX>=<seconds>
 * Example: REDIS_TTL_PRODUCT=7200 (2 hours)
 */
export const getRouteTTLWithEnvOverride = (routePrefix: string): number => {
    const envKey = `REDIS_TTL_${routePrefix.toUpperCase()}`;
    const envValue = process.env[envKey];

    if (envValue && !isNaN(parseInt(envValue, 10))) {
        return parseInt(envValue, 10);
    }

    return getRouteTTL(routePrefix);
};