import PagesController from "./pages.controllers";
import {UriValiadtion} from './middleware/pages.middleware'
// import Pokedex from './pages.schema'

const PagesOptions = {
    // schema:Pokedex,
    prehandler:UriValiadtion,
    handler: PagesController,
};

export { PagesOptions };
