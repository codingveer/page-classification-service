
import ProductsController from "./fitment.controller";
import { uriValiadtion } from "./middleware/fitmentValidator";

const FitmentsOptions = {
    // prehandler: uriValiadtion,
    handler: ProductsController,
};

export { FitmentsOptions };
