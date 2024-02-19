import { getVehicle } from "./vehicle.controller";
import { VehicleSchema } from "./vehicle.schema";
import vehicleMiddleware from "./middleware/vehicle.middleware";

const vehicleOptions = {
    schema: VehicleSchema,
    preHandler: vehicleMiddleware,
    handler: getVehicle,
};

export { vehicleOptions };
