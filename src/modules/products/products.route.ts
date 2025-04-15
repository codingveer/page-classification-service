import { RouteOptions, type FastifyInstance } from "fastify";
import { ProductsOptions } from "./products.options";

const productsRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get("/v2/products", ProductsOptions);
    done();
};

export default productsRoute;
