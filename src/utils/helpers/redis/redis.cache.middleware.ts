import {
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { getCache, getHashedKey, setCache, sanitizeKey } from "./redis.service";
import { QueryType } from "../../../modules/pageType/pageType.type";
import { getRouteTTLWithEnvOverride } from "./route-ttl-config";

export const redisGetCacheMiddleware = async (
    req: FastifyRequest<{ Querystring: QueryType }>,
    reply: FastifyReply,
) => {
    const isRedisCachingEnabled = isCurrentRouteCachingEnabled(req);

    if (isRedisCachingEnabled) {
        try {
            // Add specific route prefixes to prevent key collisions between different request types
            let routePrefix: string;
            let keyData: string;

            if (req.url.includes('/v3/pageType')) {
                routePrefix = 'pageType';
                keyData = getPageTypeCacheKey(req);
            } else if (req.url.includes('/v2/product')) {
                routePrefix = 'product';
                keyData = getHashedKey(req.url);
            } else if (req.url.includes('/v3/pages')) {
                routePrefix = 'pages';
                keyData = getHashedKey(req.url);
            } else if (req.url.includes('/v2/fitment')) {
                routePrefix = 'fitment';
                keyData = getHashedKey(req.url);
            } else {
                routePrefix = 'general';
                keyData = getHashedKey(req.url);
            }

            const rawCacheKey = `pas_${routePrefix}_${keyData}`;
            // Pre-sanitize the key to ensure consistency between set and get operations
            const redisCacheKey = sanitizeKey(rawCacheKey);
            const cachedResponse = await getCache(redisCacheKey, true);
            reply.locals.redisCacheKey = redisCacheKey

            if (cachedResponse) {
                // Check for successful response - handle both pageType and general response structures
                const isPageTypeResponse = cachedResponse && cachedResponse.results && cachedResponse.results.status_code === 200;
                const isGeneralSuccessResponse = cachedResponse &&
                    typeof cachedResponse === 'object' &&
                    cachedResponse.data &&
                    typeof cachedResponse.data === 'object' &&
                    Object.keys(cachedResponse.data).length > 0;
                const isSuccessfulResponse = isPageTypeResponse || isGeneralSuccessResponse;

                if (isSuccessfulResponse) {
                    reply.locals.cacheResponseSent = true
                    const response = { ...cachedResponse, isCachedResponse: true, cacheKey: redisCacheKey };
                    return reply.code(200).send(response);
                } else {
                    // Don't serve cached error responses - let the handler process the request fresh
                }
            }
        } catch (error) {
            console.error("Error in Redis Get Cache:", error.message);
        }
    }
};

export const redisSetCacheMiddleware = async (
    req: FastifyRequest<{ Querystring: QueryType }>,
    reply: FastifyReply,
    payload: unknown
) => {
    const isRedisCachingEnabled = isCurrentRouteCachingEnabled(req);
    const { redisCacheKey, cacheResponseSent, cacheProcessed } = reply.locals;

    // Prevent multiple cache processing for the same request
    if (cacheProcessed) {
        return;
    }

    // Only cache if Redis is enabled, response wasn't already sent by cache, and we have a valid response
    if (isRedisCachingEnabled && !cacheResponseSent && reply.statusCode === 200) {
        // Mark as processed to prevent duplicate processing
        reply.locals.cacheProcessed = true;
        if (redisCacheKey && payload) {
            try {
                // Parse the payload to check if it's a successful response
                let responseData;
                if (typeof payload === 'string') {
                    try {
                        responseData = JSON.parse(payload);
                    } catch (parseError) {
                        responseData = { results: { status_code: 200 } };
                    }
                } else {
                    responseData = payload;
                }

                // Check for successful response - handle both pageType and pages response structures
                const isPageTypeResponse = responseData && responseData.results && responseData.results.status_code === 200;
                const isGeneralSuccessResponse = responseData &&
                    typeof responseData === 'object' &&
                    responseData.data &&
                    typeof responseData.data === 'object' &&
                    Object.keys(responseData.data).length > 0;
                const isSuccessfulResponse = isPageTypeResponse || isGeneralSuccessResponse;

                if (isSuccessfulResponse) {
                    let cacheValue: string;

                    if (typeof payload === 'string') {
                        cacheValue = payload;
                    } else if (payload instanceof Buffer) {
                        cacheValue = payload.toString('utf8');
                    } else {
                        cacheValue = JSON.stringify(payload);
                    }

                    // Extract route prefix from cache key to determine TTL
                    // Cache key format: "pas_routePrefix_keyData"
                    const routePrefix = extractRoutePrefix(redisCacheKey as string);
                    const customTTL = getRouteTTLWithEnvOverride(routePrefix);

                    // Set cache with route-specific TTL
                    await setCache(redisCacheKey as string, cacheValue, true, customTTL, true);
                }
            } catch (err) {
                console.error("Failed to set cache:", err.message);
            }
        }
    }
};

// CHECKING IF REDIS CACHING IS ENABLED FOR THE CURRENT ROUTE
const isCurrentRouteCachingEnabled = (req: FastifyRequest<{ Querystring: QueryType }>): boolean => {
    try {
        // Only cache specific high-value routes to reduce Redis entries
        const cacheableRoutes = [
            '/v3/pageType',
            '/v2/product',
            '/v3/pages',
            '/v2/fitment'
        ];
        
        const isCacheableRoute = cacheableRoutes.some(route => req.url.startsWith(route));
        
        return process.env.REDIS_ON === 'true' && 
               req.query?.skip_cache !== 'true' &&
               isCacheableRoute;
    } catch (error) {
        console.error('error in isCurrentRouteCachingEnabled', error.message)
        return false
    }
}

const getPageTypeCacheKey = (req: FastifyRequest<{ Querystring: QueryType }>): string => {
    try {
        const requestUrl = req.query.request_url;
        if (!requestUrl) throw new Error("request_url is required");

        // Return the original request_url - length validation handled in Redis service
        return requestUrl;
    } catch (error) {
        throw new Error("Error in getPageTypeCacheKey: " + error.message);
    }
};

/**
 * Extract route prefix from cache key
 * Cache key format: "pas_routePrefix_keyData"
 * @param cacheKey - The full cache key
 * @returns Route prefix (pageType, product, pages, fitment, general)
 */
const extractRoutePrefix = (cacheKey: string): string => {
    try {
        // Split by underscore and get the second part (routePrefix)
        const parts = cacheKey.split('_');
        if (parts.length >= 2 && parts[0] === 'pas') {
            return parts[1]; // routePrefix
        }
        return 'general'; // fallback
    } catch (error) {
        return 'general'; // fallback on error
    }
};