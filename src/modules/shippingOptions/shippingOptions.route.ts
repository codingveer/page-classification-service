
import { RouteOptions, type FastifyInstance } from 'fastify'
import { estimatedDeliveryDatesInBatchShippingOptions, estimatedDeliveryDatesShippingOptions } from './shippingOptions.options'

/**
 * 
 * @param fastify 
 * @param options 
 * @param done 
 */
const shippingOptionsRoute = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    fastify.get('/shipping-options/getEstimatedDeliveryDates', estimatedDeliveryDatesShippingOptions)
    fastify.post('/shipping-options/getEstimatedDeliveryDatesBatch', estimatedDeliveryDatesInBatchShippingOptions)

    done()
}

export default shippingOptionsRoute;
