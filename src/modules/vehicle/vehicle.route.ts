import { RouteOptions, type FastifyInstance } from "fastify";
import { vehicleOptions } from "./vehicle.options";

const vehicleRoutes = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get("/vehicle", vehicleOptions);

    done();
};

export default vehicleRoutes;
