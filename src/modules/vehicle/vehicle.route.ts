import { RouteOptions, type FastifyInstance } from "fastify";
import { vehicleOptions } from "./vehicle.options";

const vehicleRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get("/vehicle", vehicleOptions);

    done();
};

export default vehicleRoute;
