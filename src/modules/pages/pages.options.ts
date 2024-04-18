import PagesController from "./pages.controllers";
import PageRequest from './pages.type'
import {UriValiadtion} from './middleware/pages.middleware'

const PagesOptions = {
    // schema:PageRequest,
    prehandler:UriValiadtion,
    handler: PagesController,
};

export { PagesOptions };
