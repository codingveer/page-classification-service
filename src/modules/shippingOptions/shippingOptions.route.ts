import { RouteOptions, type FastifyInstance } from "fastify";
import { shippingOptionsOptions } from "./shippingOptions.options";

const shippingOptionsRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get("/v1/shipping-options/getEstimatedDeliveryDates", shippingOptionsOptions);

    done();
};

export default shippingOptionsRoute;