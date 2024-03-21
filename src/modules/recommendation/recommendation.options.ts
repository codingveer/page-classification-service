import podNameValidator from "./middleware/recommendation.middleware";
import recommendationController from "./recommendation.controller"
// import { recommendationSchema } from './recommendation.schema';

const recommendationOptions = {
    // schema: recommendationSchema,
    // preHandler: [podNameValidator],
    handler: recommendationController
}

export {
    recommendationOptions
}