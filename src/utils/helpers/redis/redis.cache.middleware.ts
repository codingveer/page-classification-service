import {
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { IRecommendationRequestParams, IRecommendationRequestQS } from '../../../modules/recommendation/recommendation.type';
import { getCache, getHashedKey, setCache } from "./redis.service";

export const redisGetCacheMiddleware = async (
    req: FastifyRequest<{ 
        Querystring: IRecommendationRequestQS, 
        Params: IRecommendationRequestParams
    }>,
    reply: FastifyReply,
) => {
    const isCacheEnabled = isCurrentRouteCachingEnabled(req)
    if(isCacheEnabled){
        try {
            const keyString = JSON.stringify({...req.params, ...req.query});
            const redisHashedKey = getHashedKey(keyString);
            const cachedResponse = await getCache(redisHashedKey);
            req.local.redisHashedKey = redisHashedKey

            if (cachedResponse) {
                req.local.cacheResponseSent = true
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
    const isCacheEnabled = isCurrentRouteCachingEnabled(req)
    if(isCacheEnabled){
        const {redisHashedKey, cacheResponseSent} = req.local

        if (reply.statusCode === 200 && !cacheResponseSent) {
            if (redisHashedKey) {
                setCache(redisHashedKey, payload);
            }
        }
    }
};

// CHEKCING IF REDIS CACHING IS ENABLED FOR THE CURRENT ROUTE
const isCurrentRouteCachingEnabled = (req: FastifyRequest):boolean => {
    try {
        let enabled: boolean = false
        const routeTitle = req.url.split('/')[1]
        const envdata: boolean = process.env[routeTitle] === 'true'

        if(envdata) {
            enabled = envdata
        }
        return enabled
    } catch (error) {
        console.log('error in isCurrentRouteCachingEnabled', error)
        return false
    }
}