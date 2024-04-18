type PreloadData = { preload: object }

/**
 * Aggregate Preload Images
 *
 * @param {Object} request Express Request Object
 * @param {Object} response Express Response Object
 * @param {function} next express Next function
 */
const preloadMiddleware = (request, response, done) => {
    const ASYNC_MIDDLEWARE_ROUTES = ['/v2/autosuggest']
    const withDataWrapper = withData => (data: PreloadData = {} as PreloadData) => {

        return withData(data);
    };

    const functionWrap = { withData: withDataWrapper(response.withData.bind(response)) };

    Object.assign(response, functionWrap);

    if(!ASYNC_MIDDLEWARE_ROUTES.includes(request.url.split('?')[0])) {
        done()
    }
};

export default preloadMiddleware;
