
import { 
    shippingOptionsController, 
    shippingOptionsInBatchController
} from './shippingOptions.controller'
import { BodyValidator, QueryValidator } from './middleware/validator'
import { 
    getEstimatedDeliveryDatesSchema,
    getEstimatedDeliveryDatesBatchSchema
} from './shippingOptions.schema'

const estimatedDeliveryDatesShippingOptions = {
    schema: getEstimatedDeliveryDatesSchema,
    preHandler: QueryValidator,
    handler: shippingOptionsController
}
const estimatedDeliveryDatesInBatchShippingOptions = {
    schema: getEstimatedDeliveryDatesBatchSchema,
    preHandler: BodyValidator,
    handler: shippingOptionsInBatchController
}

export {
    estimatedDeliveryDatesShippingOptions,
    estimatedDeliveryDatesInBatchShippingOptions
}