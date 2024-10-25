import { RouteOptions, type FastifyInstance } from "fastify";
import { VehicleOption } from "./vehicle.options";

const vehiclesRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get("/v2/vehicles", VehicleOption);
    done();
};

export default vehiclesRoute;
