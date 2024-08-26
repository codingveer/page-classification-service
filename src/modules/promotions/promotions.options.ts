import promotionsSchema from './promotions.schema'
import promotionsValidator from './middleware/promotionsValidator'
import promotionsMiddleware from './middleware/promotionsMiddleware'
import promotionsController from './promotions.controller'

const promotionOptions = {
    schema: promotionsSchema,
    preHandler: [promotionsMiddleware, promotionsValidator],
    handler: promotionsController,
    compress: {
        inflateIfDeflated: true,
        threshold: 128,
    }
}

export {
    promotionOptions
}