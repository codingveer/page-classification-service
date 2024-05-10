import PagesController from "./pages.controllers";
import {UriValiadtion} from './middleware/pages.middleware'

import PagesSchema from "./pages.schema";

const PagesOptions = {
    options:PagesSchema,
    prehandler:UriValiadtion,
    handler: PagesController,
};

export { PagesOptions };
