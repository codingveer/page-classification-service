import PagesController from "./pages.controllers";
import { UriValiadtion } from './middleware/pages.middleware'

const PagesOptions = {
    // schema: PagesSchema,
    prehandler: UriValiadtion,
    handler: PagesController,
};

export { PagesOptions };
