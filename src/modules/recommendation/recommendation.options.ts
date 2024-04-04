import podNameValidator from "./middleware/recommendation.middleware";
import {redisGetCacheMiddleware, redisSetCacheMiddleware} from "../../utils/helpers/redis/redis.cache.middleware";
import recommendationController from "./recommendation.controller"
import { recommendationSchema } from './recommendation.schema';

const recommendationOptions = {
    schema: recommendationSchema,
    preHandler: [podNameValidator , redisGetCacheMiddleware],
    onSend : [redisSetCacheMiddleware],
    handler: recommendationController
}

export {
    recommendationOptions
}