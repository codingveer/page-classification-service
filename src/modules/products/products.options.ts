import pdpValidator from "./middleware/pdpValidator";
import ProductsController from "./products.controller";
import { productsSchema } from "./products.schema";

const ProductsOptions = {
    schema: productsSchema,
    prehandler: pdpValidator,
    handler: ProductsController,
};

export { ProductsOptions };
