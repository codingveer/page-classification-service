import { RouteOptions, type FastifyInstance } from "fastify";
import { PagesOptions } from "./pages.options";

const pagesRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get("/v3/pages", PagesOptions);
    done();
};

export default pagesRoute;
