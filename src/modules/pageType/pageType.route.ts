import { RouteOptions, type FastifyInstance } from "fastify";
import { PageTypeOptions } from "./pageType.options";

const productsRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get("/v3/pageType", PageTypeOptions);
    done();
};

export default productsRoute;
