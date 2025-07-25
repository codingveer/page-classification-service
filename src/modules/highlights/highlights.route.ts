import { RouteOptions, type FastifyInstance } from "fastify";
import { highlightsPutOptions, highlightsDeleteOptions } from "./highlights.options";

const highlightsRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.put("/v2/highlights", highlightsPutOptions);
    fastify.delete("/v2/highlights/:sku", highlightsDeleteOptions);
    done();
};

export default highlightsRoute;
