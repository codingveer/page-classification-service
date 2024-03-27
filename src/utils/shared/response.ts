import HTTP from 'http-status-codes';
import Debugger from './Debugger';
import Stopwatch from './Stopwatch';

interface Data {
    error: Body 
}

interface Body {
    body: {
        partial: boolean
    }
}

/**
 * Nodes of data could be for a composite route response
 * or a normal route response. This method processes data
 * differently for the composite route response.
 *
 * @param {Array|Object} nodes
 *
 * @returns {Array|Object}
 */
function processData(nodes) {
    // Determine if nodes is an array or an object
    let newNodes = Array.isArray(nodes) ? [] : {};
    const errors = [];

    // Iterate through nodes
    Object.entries(nodes).forEach(([name, data]: [name: string, data: Data]) => {
        let node: Data | boolean = data;

        // Check for and handle errors
        if (data && data.error) {
            const source = `/data/${name}`;
            const partial = data.error.body && data.error.body.partial ? data.error.body.partial : false;
            if (partial) {
                node = partial;
            } else {
                node = null; // empty original node
            }
            if (!Array.isArray(data.error)) {
                errors.push({ source: { node: source }, ...data.error });
            } else {
                data.error.forEach((err) => {
                    errors.push({ source: { node: source }, ...err });
                });
            }
        }

        newNodes[name] = node;
    });

    // Check if newNodes is "empty" and nodes is defined
    if (Object.keys(newNodes).length === 0 && nodes !== undefined) {
        newNodes = nodes;
    }

    const result: {data: object, errors?: object[]} = { data: newNodes };

    // Add errors to result if any
    if (errors.length > 0) {
        result.errors = errors;
    }

    return result;
}


/**
 * Functionality is the same as processData. The only difference is
 * that this accepts and array of response and combine them into a
 * single error.
 *
 * @param {Array} nodes
 *
 * @returns {Object}
 */
function processArrayData(nodes) {
    // Determine if nodes is an array or an object
    const newNodes = Array.isArray(nodes) ? [] : {};
    const errors = [];

    // Iterate through nodes
    Object.entries(nodes).forEach(([name, data]: [name: string, data: Data]) => {
        let node = data;

        // Check for and handle errors
        if (data && data.error) {
            const source = `/data/${name}`;
            node = null; // empty original node

            if (!Array.isArray(data.error)) {
                errors.push({ source: { node: source }, ...data.error });
                newNodes[name] = node;
            } else {
                data.error.forEach((err) => {
                    errors.push({ source: { node: source }, ...err });
                });
            }
        }

        newNodes[name] = node;
    });

    const result: {data: object, errors?: object[]} = { data: newNodes };

    // Add errors to result if any
    if (errors.length > 0) {
        result.errors = errors;
    }

    return result;
}


/**
 * Helper methods for the Response object.
 *
 * @returns {Object}
 */
function customMethods() {
    // const HTTP = {
    //     OK: 200,
    //     PARTIAL_CONTENT: 206,
    //     INTERNAL_SERVER_ERROR: 500,
    //     NOT_FOUND: 404,
    // };

    return {
        setCompositeStatus(result) {
            let responseStatus = HTTP.OK;
            const { data, errors } = result;

            const dataNode = data || {};
            const nodeCount = Object.keys(dataNode).length;
            const errorCount = (errors && errors.length) || 0;

            if (errorCount > 0) {
                responseStatus = HTTP.PARTIAL_CONTENT;
            }

            if (errorCount >= nodeCount || this._hasWidgetError(dataNode)) {
                responseStatus = HTTP.INTERNAL_SERVER_ERROR;
            }

            if (errorCount >= nodeCount && !dataNode.widgets) {
                const [{ status, code }] = errors;
                responseStatus = status || code || HTTP.INTERNAL_SERVER_ERROR;
            }

            this.status(responseStatus)

            return this
        },

        _hasWidgetError(data) {
            return !data || data.widgets === null;
        },

        withData(data) {
            const result = processData(data);
            return result
        },

        withArrayData(data) {
            const result = processArrayData(data);
            
            return this.setCompositeStatus(result)
        },

        withInternalError(message) {
            return this.withError(message, HTTP.INTERNAL_SERVER_ERROR);
        },

        withNotFoundError(message) {
            return this.withError(message, HTTP.NOT_FOUND);
        },

        withError(message, status, errorCode = null) {
            return this.status(status).json({ errors: { message, status, errorCode } });
        },

        withErrors(aErrors) {
            const {
                code = HTTP.INTERNAL_SERVER_ERROR,
                name,
                body = {},
                message = 'Internal Server Error.',
            } = aErrors;

            const status = typeof code === 'number' ? code : HTTP.INTERNAL_SERVER_ERROR;
            const error = { name, message };

            if (body && body.errors) {
                Object.assign(error, { items: body.errors });
            }

            const errors = [error];
            return this.status(status).json({ errors });
        },
    };
}


// Add custom response methods
export default (request, response, next) => {
    Object.assign(response, customMethods());
    // 
    const { query } = request;

    // record debug data when debug is enabled.
    if (Boolean(query.debug) === true) {
        const watch = Stopwatch.create();
        watch.start();

        Object.assign(response, {
            withData(data) {
                const debug:  {
                    elapsed: number;
                    version: string;
                    env: string;
                    devVersion?: string
                } = {
                    elapsed: watch.stop(),
                    version: process.env.npm_package_version,
                    env: process.env.NODE_ENV,
                };
                const devVersion: string = process.env.DEV_VERSION;

                if (devVersion) {
                    debug.devVersion = devVersion;
                }

                Debugger.collect(debug);

                const result = processData(data);
                

                return this.setCompositeStatus(result)
                    .json(Object.assign({ debug: Debugger.data() }, result));
            },
        });
    }

    next();
};
