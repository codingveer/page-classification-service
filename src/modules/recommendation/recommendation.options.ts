import podNameValidator from "./middleware/recommendation.middleware";
import {redisGetCachaeMiddleware, redisSetCacheMiddleware} from "../../utils/helpers/redis/redis.cache.middleware";
import recommendationController from "./recommendation.controller"
import { recommendationSchema } from './recommendation.schema';

const recommendationOptions = {
    schema: recommendationSchema,
    preHandler: [podNameValidator, redisGetCachaeMiddleware],
    onSend : [redisSetCacheMiddleware],
    handler: recommendationController
}

export {
    recommendationOptions
}