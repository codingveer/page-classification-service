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
    try {
        const {podName} = req.params
        const keyString = JSON.stringify({podName, ...req.query});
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

};

export const redisSetCacheMiddleware = async (
    req: FastifyRequest<{ 
        Querystring: IRecommendationRequestQS,
        Params: IRecommendationRequestParams
    }>,
    reply: FastifyReply,
    payload : unknown
) => {

    const {redisHashedKey, cacheResponseSent} = req.local

    if (reply.statusCode === 200 && !cacheResponseSent) {
        if (redisHashedKey) {
            setCache(redisHashedKey, payload);
        }
    }
};