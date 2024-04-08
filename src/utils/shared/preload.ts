type PreloadData = { preload: object }

/**
 * Aggregate Preload Images
 *
 * @param {Object} request Express Request Object
 * @param {Object} response Express Response Object
 * @param {function} next express Next function
 */
const preloadMiddleware = (request, response, done) => {
    const withDataWrapper = withData => (data: PreloadData = {} as PreloadData) => {

        return withData(data);
    };

    const functionWrap = { withData: withDataWrapper(response.withData.bind(response)) };

    Object.assign(response, functionWrap);

    done()
};

export default preloadMiddleware;
