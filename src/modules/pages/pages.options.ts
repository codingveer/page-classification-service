import PagesController from "./pages.controllers";
import { uriValidation } from './middleware/pages.middleware'
import { pagesSchema } from "./pages.schema";

const PagesOptions = {
    schema: pagesSchema,
    preHandler: uriValidation,
    handler: PagesController,
    compress: {}
};

export { PagesOptions };
