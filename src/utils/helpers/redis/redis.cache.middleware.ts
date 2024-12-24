import {
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { IRecommendationRequestParams, IRecommendationRequestQS } from '../../../modules/recommendation/recommendation.type';
import { getCache, setCache } from "./redis.service";
import { routeToRedisFlagMapping } from "./routeToRedisMapping";

export const redisGetCacheMiddleware = async (
    req: FastifyRequest<{ 
        Querystring: IRecommendationRequestQS, 
        Params: IRecommendationRequestParams
    }>,
    reply: FastifyReply,
) => {
    const isRedisCachingEnabled = isCurrentRouteCachingEnabled(req)
    if(isRedisCachingEnabled){
        try {
            const redisCacheKey = req.url
            const cachedResponse = await getCache(redisCacheKey);
            reply.locals.redisCacheKey = redisCacheKey

            if (cachedResponse) {
                reply.locals.cacheResponseSent = true
                reply.code(200).send({...cachedResponse, isCachedResponse: true});
            }
        } catch (error) {
            reply.log.debug("Debug level of logging");
            reply.log.debug(error);
            reply.code(500).send(error);
        }
    }
};

export const redisSetCacheMiddleware = async (
    req: FastifyRequest<{ 
        Querystring: IRecommendationRequestQS,
        Params: IRecommendationRequestParams
    }>,
    reply: FastifyReply,
    payload: unknown
) => {
    const isRedisCachingEnabled = isCurrentRouteCachingEnabled(req);
    if (isRedisCachingEnabled) {
        const { redisCacheKey, cacheResponseSent } = reply.locals;

        if (reply.statusCode === 200 && !cacheResponseSent) {
            if (redisCacheKey) {
                try {
                    await setCache(redisCacheKey as string, payload as string);
                } catch (err) {
                    console.error('Failed to set cache:', err.message);
                }
            }
        }
    }
};

// CHEKCING IF REDIS CACHING IS ENABLED FOR THE CURRENT ROUTE
const isCurrentRouteCachingEnabled = (req: FastifyRequest):boolean => {
    try {
        let path = req.routerPath
        if(req.routerPath.startsWith('/v3/nav-categories'))  path = '/v3/nav-categories'

        return req.method === 'GET' && process.env[routeToRedisFlagMapping[path]] === 'true'
    } catch (error) {
        console.error('error in isCurrentRouteCachingEnabled', error.message)
        return false
    }
}