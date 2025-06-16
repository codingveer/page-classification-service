import overrides from './overrides';

export default class BaseController {
    constructor() {
    }

    async getFields(request, pageType?) {
        const { query, body } = request;
        const fields = query?.fields != undefined ? query.fields : body && body.fields != undefined ? body.fields : undefined
        const section = query?.section != undefined ? query.section : body && body.section != undefined ? body.section : undefined
        let fieldList = [];

        if (section === 'above') {
            return this._aboveFields(fields);
        }


        if (typeof (fields) === 'string' && fields) {
            fieldList = fieldList.concat(fields.split(',').map(e => e.trim()));
            fieldList = ([...new Set(fieldList)]).filter(e => (e !== ''));
        }

        return Promise.resolve(fieldList);
    }

    /**
   * Used for getting fields from widgets above the fold.
   * Returns fields and widgets
   *
   *
   * @param {String} domain
   * @param {String} pageType
   *
   * @returns {Object}
   */
    async _aboveFields(fields) {
        let fieldList = [];
        fieldList = fieldList.concat(fields.split(',').map(e => e.trim()));
        fieldList = ([...new Set(fieldList)]).filter(e => (e !== ''));

        return fieldList
    }

    /**
   * Extract the domain from the request object.
   * This will always have a value as there's a middleware
   * that validates routes that needs domain parameter.
   *
   * @param {Object} request
   *
   * @returns {String}
   */
    getDomain(request) {
        const { query, body } = request;

        if (body && body.domain) {
            return body.domain;
        }

        if (query && query.domain) {
            return query.domain;
        }

        return '';
    }

    /**
   * Extract the orderId from the request object.
   * This needs to be passed to cart/checkout pages
   *
   * @param {Object} request
   *
   * @returns {String}
   */
    getOrderId(request) {
        const { query, body, params } = request;

        if (body && body.orderId) {
            return body.orderId;
        }

        if (query && query.orderId) {
            return query.orderId;
        }

        if (params && params.orderId) {
            return params.orderId;
        }

        return '';
    }

    /**
   * Extract the customerId from the request object.
   * This needs to be passed to account pages
   *
   * @param {Object} request
   *
   * @returns {String}
   */
    getCustomerId(request) {
        const { query, body, params } = request;

        if (body && body.customerId) {
            return body.customerId;
        }

        if (query && query.customerId) {
            return query.customerId;
        }

        if (params && params.customerId) {
            return params.customerId;
        }

        return '';
    }

    /**
   * Extract the overrides from the request object.
   * This needs to be passed to cart/checkout pages
   *
   * @param {Object} request
   *
   * @returns {String}
   */
    getOverrides(request) {
        const { query, body, headers } = request;
        const req = {};

        Object.entries(overrides).forEach(([key, value]: [key: string, value: string]) => {
            if (body && body[value]) {
                req[key] = body[value];
            }

            if (query && query[value]) {
                req[key] = query[value];
            }

            if (headers && headers[value]) {
                req[key] = headers[value];
            }
        });


        return req;
    }
    /**
   * Returns true if any of the search term is found
   * in fields or section query param, otherwise false
   *
   * @param  {Array<String>} fields
   * @param  {...String} search
   *
   * @returns {Boolean}
   */
    inFields(fields, ...search) {
        return fields.some(e => search.includes(e));
    }

    /**
   * Filter result by fields
   *
   * @param {Array<String>} fields
   * @param {Object} data
   *
   * @returns Object
   */
    filterByFields(fields, data) {
        const result = {};

        fields.map((field) => {
            const value = this._get(data, field);

            return result[field] = value;
        });

        return result;
    }

    /**
   * Returns true if section is equal to 'above'
   * or section and field param not found, otherwise false
   *
   * @param {Request} request
   *
   * @returns {Boolean}
   */
    onLoad(request) {
        const { query, body } = request;
        const section = query.section != undefined ? query.section : body && body.section != undefined ? body.section : undefined
        const fields = query.fields != undefined ? query.fields : body && body.fields != undefined ? body.fields : undefined;

        return section === 'above' || (section !== 'above' && fields == undefined);
    }

    /**
   * Returns fields from widget
   *
   * @param {Object} widget
   * @param {String} node
   *
   * @returns {Array<String>}
   */
    _fieldList(widget, node = 'fields') {
        let fields = this._get(widget, `apiDetails.${node}`, []);

        if (typeof fields === 'string') {
            fields = fields.split(',')
                .map(el => el.trim())
                .filter(el => el !== '');
        }

        return fields;
    }
    _get(object, path, defaultValue?) {
        const keys = path.split('.');
        let result = object;

        for (const key of keys) {
            if (result && typeof result === 'object' && key in result) {
                result = result[key];
            } else {
                return defaultValue;
            }
        }

        return result !== undefined ? result : defaultValue;
    }

}
