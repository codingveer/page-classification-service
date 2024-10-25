import VehicleController from "./VehiclesController";
import { UriValiadtion } from "./middleware/pages.middleware";

import PagesSchema from "./pages.schema";

const VehiclesController = new VehicleController();

const VehicleOption = {
    schema: PagesSchema,
    prehandler: UriValiadtion,
    handler: VehiclesController.getVehicleIdByYMM.bind(VehiclesController),
};

export { VehicleOption };
