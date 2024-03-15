import recommendationController from "./recommendation.controller"
import { recommendationSchema } from './recommendation.schema';

const recommendationOptions = {
    schema: recommendationSchema,
    // preHandler: ,
    handler: recommendationController
}

export {
    recommendationOptions
}