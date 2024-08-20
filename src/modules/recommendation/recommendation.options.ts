import podNameValidator from "./middleware/recommendation.middleware";
import recommendationController from "./recommendation.controller";
import { recommendationSchema } from './recommendation.schema';
import { RouteOptions } from 'fastify';

const recommendationOptions = {
    schema: recommendationSchema,
    preHandler: [podNameValidator],
    handler: recommendationController,
    compress: false as unknown as RouteOptions['compress'] // Disable compression for this route
}

export {
    recommendationOptions
}
