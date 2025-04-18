import pdpValidator from "./middleware/pdpValidator";
import ProductsController from "./fitment.controller";

const FitmentsOptions = {
    // schema: PagesSchema,
    // prehandler: pdpValidator,
    handler: ProductsController,
};

export { FitmentsOptions };
