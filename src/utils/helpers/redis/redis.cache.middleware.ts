import {
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { IRecommendationRequestParams, IRecommendationRequestQS } from '../../../modules/recommendation/recommendation.type';
import { getCache, getHashedKey, setCache } from "./redis.service";

interface CustomFastifyReply extends FastifyReply {
    cacheResponseSent?: boolean,
    redisHashedKey?: string
}


export const redisGetCacheMiddleware = async (
    req: FastifyRequest<{ 
        Querystring: IRecommendationRequestQS, 
        Params: IRecommendationRequestParams
    }>,
    reply: CustomFastifyReply,
) => {
    try {
        const {podName} = req.params
        const keyString = JSON.stringify({podName, ...req.query});
        const redisHashedKey = getHashedKey(keyString);
        const cachedResponse = await getCache(redisHashedKey);
        reply.redisHashedKey = redisHashedKey

        if (cachedResponse) {
            reply.cacheResponseSent = true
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
    reply: CustomFastifyReply,
    payload : unknown
) => {

        const {redisHashedKey, cacheResponseSent} = reply

        if (reply.statusCode === 200 && !cacheResponseSent) {
            if (redisHashedKey) {
                setCache(redisHashedKey, payload);
            }
        }
};