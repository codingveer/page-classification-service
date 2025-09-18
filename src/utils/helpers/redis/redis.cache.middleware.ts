import {
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { getCache, getHashedKey, setCache } from "./redis.service";
import { QueryType } from "../../../modules/pageType/pageType.type";

export const redisGetCacheMiddleware = async (
    req: FastifyRequest<{ Querystring: QueryType }>,
    reply: FastifyReply,
) => {
    const isRedisCachingEnabled = isCurrentRouteCachingEnabled(req);

    if (isRedisCachingEnabled) {
        try {
            const redisCacheKey =
                `pas_${req.url.includes('/v3/pageType') ? getPageTypeCacheKey(req) : getHashedKey(req.url)}`
            const cachedResponse = await getCache(redisCacheKey);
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
                    const isDebugMode = process.env.PAGETYPE_DEBUG === 'true';
                    if (isDebugMode) {
                        if (process.env.isBot !== "true") console.log(`[PAS Cache] Serving cached response for: ${redisCacheKey}`);
                    }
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
                        console.warn(`[PAS Cache] Cannot parse payload as JSON, treating as successful: ${redisCacheKey}`);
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

                    await setCache(redisCacheKey as string, cacheValue, true);
                }
            } catch (err) {
                console.error("Failed to set cache:", err.message);
            }
        }
    }
};

// CHEKCING IF REDIS CACHING IS ENABLED FOR THE CURRENT ROUTE
const isCurrentRouteCachingEnabled = (req: FastifyRequest<{ Querystring: QueryType }>): boolean => {
    try {
        return process.env.REDIS_ON === 'true' && req.query?.skip_cache !== 'true'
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