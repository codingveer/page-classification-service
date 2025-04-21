import { RouteOptions, type FastifyInstance } from "fastify";
import { FitmentsOptions } from "./fitment.options";

const fitmentRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get("/v2/fitment", FitmentsOptions);
    done();
};

export default fitmentRoute;
