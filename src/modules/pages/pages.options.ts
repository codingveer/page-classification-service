import PagesController from "./pages.controllers";
import { UriValiadtion } from './middleware/pages.middleware'
import { pagesSchema } from "./pages.schema";

const PagesOptions = {
    schema: pagesSchema,
    prehandler: UriValiadtion,
    handler: PagesController,
};

export { PagesOptions };
