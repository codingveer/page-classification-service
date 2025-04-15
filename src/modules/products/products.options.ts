import pdpValidator from "./middleware/pdpValidator";
import ProductsController from "./products.controller";

const ProductsOptions = {
    // schema: PagesSchema,
    prehandler: pdpValidator,
    handler: ProductsController,
};

export { ProductsOptions };
