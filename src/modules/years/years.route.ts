import { RouteOptions, type FastifyInstance } from "fastify";
import { yearsOptions } from "./years.options";

const yearsRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get("/v2/years", yearsOptions);

    done();
};

export default yearsRoute;
