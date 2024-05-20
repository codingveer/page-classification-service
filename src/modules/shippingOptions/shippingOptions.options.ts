
import {
    shippingOptionsController,
    shippingOptionsInBatchController
} from './shippingOptions.controller'
import { BodyValidator, QueryValidator } from './middleware/validator'
import {
    getEstimatedDeliveryDatesSchema,
    getEstimatedDeliveryDatesBatchSchema
} from './shippingOptions.schema'
import shippingOptionsMiddleware from './middleware/shippingOptionsMiddleware'

const estimatedDeliveryDatesShippingOptions = {
    schema: getEstimatedDeliveryDatesSchema,
    preHandler: [shippingOptionsMiddleware, QueryValidator],
    handler: shippingOptionsController
}
const estimatedDeliveryDatesInBatchShippingOptions = {
    schema: getEstimatedDeliveryDatesBatchSchema,
    preHandler: [shippingOptionsMiddleware, BodyValidator],
    handler: shippingOptionsInBatchController
}

export {
    estimatedDeliveryDatesShippingOptions,
    estimatedDeliveryDatesInBatchShippingOptions
}