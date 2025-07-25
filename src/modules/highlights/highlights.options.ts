
import {productHighlightsDeleteHandler, productHighlightsSetHandler} from "./highlights.controller";

const highlightsDeleteOptions = {
    handler: productHighlightsDeleteHandler,
};

const highlightsPutOptions = {
    handler: productHighlightsSetHandler,
};

export { highlightsDeleteOptions, highlightsPutOptions };
