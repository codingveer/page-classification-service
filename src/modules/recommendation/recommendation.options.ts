import queryStringValidator from "./middleware/recommendation.middleware";
import recommendationController from "./recommendation.controller"
import { recommendationSchema } from './recommendation.schema';

const recommendationOptions = {
    schema: recommendationSchema,
    preHandler: [queryStringValidator],
    handler: recommendationController
}

export {
    recommendationOptions
}