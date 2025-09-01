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
            const redisCacheKey = `pas_${req.url.includes('/v3/pageType') ? getPageTypeCacheKey(req) : getHashedKey(req.url)}`
            const cachedResponse = await getCache(redisCacheKey);
            reply.locals.redisCacheKey = redisCacheKey

            if (cachedResponse) {
                reply.locals.cacheResponseSent = true
                reply.code(200).send({ ...cachedResponse, isCachedResponse: true, cacheKey : redisCacheKey });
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
    const { redisCacheKey, cacheResponseSent } = reply.locals;

    if (isRedisCachingEnabled && reply.statusCode === 200 && !cacheResponseSent) {
        if (redisCacheKey) {
            try {
                setCache(redisCacheKey as string, payload as string);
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

        return requestUrl;
    } catch (error) {
        throw new Error("Error in getPageTypeCacheKey: " + error.message);
    }
};