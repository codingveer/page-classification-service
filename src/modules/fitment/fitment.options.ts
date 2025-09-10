
import ProductsController from "./fitment.controller";
import { uriValidation } from "./middleware/fitmentValidator";

const FitmentsOptions = {
    // prehandler: uriValidation,
    handler: ProductsController,
};

export { FitmentsOptions };
