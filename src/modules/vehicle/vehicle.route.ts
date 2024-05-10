import { RouteOptions, type FastifyInstance } from "fastify";
import { vehicleOptions } from "./vehicle.options";

const vehicleRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get("/v2/vehicle", vehicleOptions);

    done();
};

export default vehicleRoute;
