type PreloadData = { preload: object }

/**
 * Aggregate Preload Images
 *
 * @param {Object} request Express Request Object
 * @param {Object} response Express Response Object
 * @param {function} next express Next function
 */
const preloadMiddleware = (_request, response) => {
    const withDataWrapper = withData => (data: PreloadData = {} as PreloadData) => {

        return withData(data);
    };

    const functionWrap = { withData: withDataWrapper(response.withData.bind(response)) };

    Object.assign(response, functionWrap);
};

export default preloadMiddleware;
