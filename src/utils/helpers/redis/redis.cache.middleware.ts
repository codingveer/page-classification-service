import {
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { IRecommendationRequestParams, IRecommendationRequestQS } from '../../../modules/recommendation/recommendation.type';
import { getCache, getHashedKey, setCache } from "./redis.service";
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
            const keyString = JSON.stringify({...req.params, ...req.query});
            const redisHashedKey = getHashedKey(keyString);
            const cachedResponse = await getCache(redisHashedKey);
            reply.locals.redisHashedKey = redisHashedKey

            if (cachedResponse) {
                reply.locals.cacheResponseSent = true
                reply.code(200).send(cachedResponse);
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
    payload : unknown
) => {
    const isRedisCachingEnabled = isCurrentRouteCachingEnabled(req)
    if(isRedisCachingEnabled){
        const {redisHashedKey, cacheResponseSent} = reply.locals

        if (reply.statusCode === 200 && !cacheResponseSent) {
            if (redisHashedKey) {
                setCache(redisHashedKey as string, payload as string);
            }
        }
    }
};

// CHEKCING IF REDIS CACHING IS ENABLED FOR THE CURRENT ROUTE
const isCurrentRouteCachingEnabled = (req: FastifyRequest):boolean => {
    try {
        return req.method === 'GET' && process.env[routeToRedisFlagMapping[req.routerPath]] === 'true'
    } catch (error) {
        console.error('error in isCurrentRouteCachingEnabled', error)
        return false
    }
}