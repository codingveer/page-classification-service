import {
    _,
    isObject,
    isEmpty,
    merge,
    toString,
    replace,
} from 'lodash';
import { VEHICLE_PARAMS, FILTER_PARAMS } from '../configs/services/search-params';

import {
    ApiError,
    InvalidInputResponseError,
    InvalidInputSecretError,
    MissingInputSecretError,
    TimeoutOrDuplicateError,
    BadRequestError,
    InvalidKeyError,
} from '../errors';
import { FastifyRequest } from 'fastify';

/**
 * Determine if newrelic is enabled.
 *
 * @returns {Boolean}
 */
export function isNewrelicEnabled() {
    const env = process.env.NEW_RELIC_ENABLED;
    const enabled = env !== 'undefined' ? parseInt(env, 10) : 1;

    return enabled === 1;
}

/**
 * Generic encoding without modifying letter case.
 *
 * @param {String} text
 *
 * @returns {String}
 */
export function encode(text = '') {
    let src = text.toString().trim();

    src = _.replace(src, /&/g, '-and-');
    src = _.replace(src, /,/g, '-comma-');
    src = _.replace(src, /\./g, '-dot-');
    src = _.replace(src, /"/g, '-qt-');
    src = _.replace(src, /\(/g, '-openp-');
    src = _.replace(src, /\)/g, '-closep-');
    src = _.replace(src, /\+/g, '-plus-');
    src = _.replace(src, /;/g, '-semi-');
    src = _.replace(src, /\//g, '-fs-');

    // this should come last as other substitutions might have unnecessary space.
    src = _.replace(src, /\s/g, '_');

    return src;
}

/**
 * Decode text from encoded value.
 *
 * @param {String} text
 *
 * @returns {String}
 */
export function decode(text = '', avoidUnderscoreReplace = false) {
    let src = text.toString().trim();

    src = _.replace(src, /-and-/g, '&');
    src = _.replace(src, /-comma-/g, ',');
    src = _.replace(src, /-dot-/g, '.');
    src = _.replace(src, /-fs-/g, '/');
    src = _.replace(src, /-qt-/g, '"');
    src = _.replace(src, /-openp-/g, '(');
    src = _.replace(src, /-closep-/g, ')');
    src = _.replace(src, /-plus-/g, '+');
    src = _.replace(src, /-semi-/g, ';');

    // this should come last as other substitutions might have unnecessary space.
    if (!avoidUnderscoreReplace) {
        src = _.replace(src, /_/g, ' ');
    }

    return src;
}

/**
 * Determine if value is falsy.
 *
 * @param {Mixed} value
 *
 * @returns {Boolean}
 */
export function isFalsy(value) {
    return !value || (isObject(value) && isEmpty(value));
}

/**
 * Encode text and convert to lower case.
 *
 * @param {String} text
 *
 * @returns {String}
 */
export function encodeToLower(text) {
    return encode(text).toLowerCase();
}

/**
 * Encoding scheme for seo related strings.
 *
 * @param {String} content
 *
 * @returns {String}
 */
export function seoEncode(content = '', noLower = false) {
    let str = content.toString().trim().toLowerCase();
    if (noLower) {
        str = content.toString().trim();
    }

    str = _.replace(str, /l-r/g, 'l-and-r');
    str = _.replace(str, /t-h/g, 't-and-h');
    str = _.replace(str, /b-g/g, 'b-and-g');
    str = _.replace(str, /b-m/g, 'b-and-m');
    str = _.replace(str, /k-n/g, 'k-and-n');
    str = _.replace(str, /j-l/g, 'j-and-l');
    str = _.replace(str, /-fs-/g, '-');
    str = _.replace(str, /-dot-/g, '');
    str = _.replace(str, /-qt-/g, '');
    str = _.replace(str, /-comma-/g, '');
    str = _.replace(str, /-openp-/g, '');
    str = _.replace(str, /-closep-/g, '');
    str = _.replace(str, /\.html/g, '');
    str = _.replace(str, /\/details/g, '');
    str = _.replace(str, / & /g, '-and-');
    str = _.replace(str, /&/g, '-and-');
    str = _.replace(str, /_/g, '-');
    str = _.replace(str, / /g, '-');
    str = _.replace(str, /\./g, '');
    str = _.replace(str, /\\'/g, '');
    str = _.replace(str, /,/g, '');
    str = _.replace(str, /\(/g, '');
    str = _.replace(str, /\)/g, '');
    str = _.replace(str, /---/g, '-');
    str = _.replace(str, /--/g, '-');
    str = _.replace(str, /\\"/g, '');
    str = _.replace(str, /\//g, '-');
    str = _.replace(str, /a---b/g, 'a-and-b');
    str = _.replace(str, /apuro/g, 'apa-uro');
    str = _.replace(str, /candm/g, 'c-and-m');
    str = _.replace(str, /pop---lock/g, 'pop-and-lock');
    str = _.replace(str, /vaip---vision/g, 'vaip-vision');

    return str;
}

/**
 * Helper function to get base image url based on domain.
 *
 * @param {String} domain
 */
export function getImageBaseUrl(domain) {
    switch (true) {
        case /cp/.test(domain):
        case /carparts/.test(domain):
            return process.env.CP_BASE_IMAGE_URL;

        default:
            return process.env.CP_BASE_IMAGE_URL;
    }
}

/**
 * Product uri generation helper.
 *
 * @param {Object} product
 *
 * @returns {String}
 */
export function generateProductUri(product) {
    const seoSku = ('brand_sku' in product && product.brand_sku !== '')
        ? `/${seoEncode(product.sku)}` : '';
    const seoBrand = ('brand' in product && product.brand !== '')
        ? `/${seoEncode(product.brand)}` : '';
    const seoPart = ('part' in product && product.part !== '')
        ? `/${seoEncode(product.part)}` : '';

    return `${seoPart}${seoBrand}${seoSku}`;
}


/**
 * Convert request uri into a seo getcontents uri format with ~ delimiter.
 *
 * @param {String} url
 *
 * @returns {String}
 */
export function generateContentsUri(url) {
    if (url === '') {
        return url;
    }

    let newUrl = '';
    const urlArray = url.split('/');

    if (urlArray[0] === '') {
        urlArray.shift();
    }

    newUrl = urlArray.join('~');

    return newUrl;
}


/**
 * Sort JSON object alphabetically by key
 *
 * @param {Object} obj
 * @param {Boolean} recursive
 *
 * @returns {Object}
 */

export function sortByKey(obj, recursive = false) {
    const ordered = {};

    _(obj).keys().sort().each((key) => {
        if (recursive && obj[key] instanceof Object && obj[key].constructor !== Array) {
            ordered[key] = sortByKey(obj[key], recursive);
        } else {
            ordered[key] = obj[key];
        }
    });

    return ordered;
}

/**
 * Generate URI for link nodes
 *
 * @param {Object} pageAttr
 *
 * @returns {String}
 */

export function getLinkByPageAttr(pageAttr) {
    const uriSegments = [];

    if (pageAttr.brand) {
        if (_.isObject(pageAttr.brand) && pageAttr.brand.brand_name) {
            uriSegments.push(seoEncode(decodeURIComponent(pageAttr.brand.brand_name)));
        } else if (_.isString(pageAttr.brand)) {
            uriSegments.push(seoEncode(decodeURIComponent(pageAttr.brand)));
        }
    }

    if (pageAttr.part) {
        if (_.isObject(pageAttr.part) && pageAttr.part.part_name) {
            uriSegments.push(seoEncode(decodeURIComponent(pageAttr.part.part_name)));
        } else if (_.isString(pageAttr.part)) {
            uriSegments.push(seoEncode(decodeURIComponent(pageAttr.part)));
        }
    }

    if (pageAttr.make) {
        if (_.isObject(pageAttr.make) && pageAttr.make.make_name) {
            uriSegments.push(seoEncode(decodeURIComponent(pageAttr.make.make_name)));
        } else if (_.isString(pageAttr.make)) {
            uriSegments.push(seoEncode(decodeURIComponent(pageAttr.make)));
        }
    }

    if (pageAttr.model) {
        if (_.isObject(pageAttr.model) && pageAttr.model.model_name) {
            uriSegments.push(seoEncode(decodeURIComponent(pageAttr.model.model_name)));
        } else if (_.isString(pageAttr.model)) {
            uriSegments.push(seoEncode(decodeURIComponent(pageAttr.model)));
        }
    }

    if (pageAttr.year) {
        if (_.isObject(pageAttr.year) && pageAttr.year.year) {
            uriSegments.push(seoEncode(pageAttr.year.year));
        } else if (_.isString(pageAttr.year)) {
            uriSegments.push(seoEncode(pageAttr.year));
        }
    }

    return `/${uriSegments.join('/')}`;
}

/**
 * Generate value for text nodes
 *
 * @param {Object} pageAttr
 *
 * @returns {String}
 */

export function getTextByPageAttr(pageAttr) {
    let text = '';

    if (pageAttr.brand) {
        if (_.isObject(pageAttr.brand) && pageAttr.brand.brand_name) {
            text += `${pageAttr.brand.brand_name} `;
        } else if (_.isString(pageAttr.brand)) {
            text += `${pageAttr.brand} `;
        }
    }

    if (pageAttr.make) {
        if (_.isObject(pageAttr.make) && pageAttr.make.make_name) {
            text += `${pageAttr.make.make_name} `;
        } else if (_.isString(pageAttr.make)) {
            text += `${pageAttr.make} `;
        }
    }

    if (pageAttr.model) {
        if (_.isObject(pageAttr.model) && pageAttr.model.model_name) {
            text += `${pageAttr.model.model_name} `;
        } else if (_.isString(pageAttr.model)) {
            text += `${pageAttr.model} `;
        }
    }

    if (pageAttr.year) {
        if (_.isObject(pageAttr.year) && pageAttr.year.year) {
            text += `${pageAttr.year.year} `;
        } else if (_.isString(pageAttr.year)) {
            text += `${pageAttr.year} `;
        }
    }

    if (pageAttr.part) {
        if (_.isObject(pageAttr.part) && pageAttr.part.part_name) {
            text += `${pageAttr.part.part_name} `;
        } else if (_.isString(pageAttr.part)) {
            text += `${pageAttr.part} `;
        }
    }

    return decodeURIComponent(text.trim());
}

/**
 * Convert the given attribute and additional uri params into UNBXD format
 *
 * @param {Object} attributes  - contains attribute of the page, this could possibly include
 *                             - make, model, part, brand and year
 * @param {Object} queryObject - Contains additional parameter to be appended to the newly
 *                             - generated url
 */
export function convertToUNBXDFormat(attributes, queryObject) {
    const vehicleParams = VEHICLE_PARAMS;
    const obj = merge({}, queryObject);
    const filteParams = FILTER_PARAMS;

    _.each(vehicleParams, (value, key) => {
        const item = _.get(attributes, `${key}.${value}`, '');

        if (item === '') {
            return;
        }

        _.set(obj, `vehicle.${key}`, encode(item));
    });


    _.each(filteParams, (value, key) => {
        const item = _.get(attributes, `${key}.${value}`, '');

        if (item === '') {
            return;
        }

        _.set(obj, `filters.${key}`, encode(item));
    });

    // Delete unnecessary params
    delete obj.uri;

    return obj;
}

/**
 * Encode given string into VLP format
 * @param {String} str
 */
export function encodeToVLP(str = '') {
    let paramStr = str.toString();
    if (paramStr === '') {
        return '';
    }

    paramStr = _.replace(paramStr, / /g, '_');
    paramStr = _.replace(paramStr, /&/g, '-and-');
    paramStr = _.replace(paramStr, /\./g, '-dot-');
    paramStr = _.replace(paramStr, /\\/g, '-qt-');
    paramStr = _.replace(paramStr, /, /g, '-comma-');
    paramStr = _.replace(paramStr, /,/g, '-comma-');
    paramStr = _.replace(paramStr, /\(/g, '-openp-');
    paramStr = _.replace(paramStr, /\)/g, '-closep-');
    paramStr = _.replace(paramStr, /\+/g, '-plus-');
    paramStr = _.replace(paramStr, /;/g, '-semmi-');
    paramStr = _.replace(paramStr, /\//g, '-fs-');

    return paramStr;
}

export function recaptchaErrors(errors) {
    if (!errors.length) {
        return new ApiError('A recaptcha error occured');
    }
    const errorList = [];

    _.each(errors, (error) => {
        switch (error) {
            case ('missing-input-secret'):
                errorList.push(new MissingInputSecretError(
                    'The secret parameter is missing.',
                    400,
                    400,
                    'missing-input-secret',
                ));
                break;
            case ('invalid-input-secret'):
                errorList.push(new InvalidInputSecretError(
                    'The secret parameter is invalid or malformed.',
                    400,
                    400,
                    'invalid-input-secret',
                ));
                break;
            case ('missing-input-response'):
                errorList.push(new MissingInputSecretError(
                    'The response parameter is missing.',
                    400,
                    400,
                    'missing-input-response',
                ));
                break;
            case ('invalid-input-response'):
                errorList.push(new InvalidInputResponseError(
                    'The response parameter is invalid or malformed.',
                    400,
                    400,
                    'invalid-input-response',
                ));
                break;
            case ('bad-request'):
                errorList.push(new BadRequestError(
                    'The request is invalid or malformed.',
                    400,
                    400,
                    'bad-request',
                ));
                break;
            case ('timeout-or-duplicate'):
                errorList.push(new TimeoutOrDuplicateError(
                    'The response is no longer valid: either is too old or has been used previously.',
                    400,
                    400,
                    'timeout-or-duplicate',
                ));
                break;
            case ('invalid-keys'):
                errorList.push(new InvalidKeyError(
                    'Secret key is invalid. Please make sure you are using a valid secret key.',
                    400,
                    400,
                    'invalid-keys',
                ));
                break;
            default:
                errorList.push(new BadRequestError(
                    'Unknown error encountered',
                    400,
                    400,
                    'bad-request-recaptcha',
                ));
        }
    });

    return errorList;
}

/**
 * Convert first letter of the word to be capital
 *
 * @param {String} text
 *
 * @returns {String}
 */
export function ucwords(text = '') {
    const str = text.toLowerCase().replace(/\b[a-z]/g, letter => letter.toUpperCase());

    return str;
}

/**
 * encoding of html entities
 *
 * @param {String} - string with html tags
 *
 * @returns {String} - string with encoded html tags
 */
export function htmlEntities(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/**
 * Get Strikethrough AB Products list from widgets
 *
 * @param {Array<Object>} widgets
 * @returns {Object} {stkProducts, stkVariants}
 */
export function getProductsForStkPricing(widgets) {
    if (!Array.isArray(widgets)) {
        return {};
    }

    const strikethroughAbWidgets = widgets.filter(x => x.name === 'strikethrough_ab');
    const strikethroughAb = _.get(strikethroughAbWidgets, '0', {});

    return {
        stkProducts: _.get(strikethroughAb, 'apiDetails', {}),
        stkVariants: _.get(strikethroughAb, 'layoutParams', {}),
    };
}

/**
 * Get new list price and save amount based from static striketrough A/B tests data
 *
 * @param {Object} existingPricing `pricing` object
 * @param {Object} productDetails `productDetails` object
 * @param {String} variation 'a', 'b', 'c' or 'd'
 * @param {Object} stkProducts  Products list from Static list
 * @param {Object} stkVariants  Strikethrough variants
 * @returns {Object} Updated `pricing` object
 */
export function getStaticSavingAmount(
    existingPricing,
    productDetails,
    variation,
    stkProducts,
    stkVariants,
) {
    const { brand, sku } = productDetails;

    if (_.get(stkProducts, `${brand}.${sku}`, false)
        && _.has(stkVariants, `${variation}`)) {
        const savePercent = _.get(stkVariants, `${variation}`);
        const isZeroVar = savePercent === 0;
        const { regularPrice } = existingPricing;

        const listPrice = isZeroVar
            ? 0
            : parseFloat((regularPrice / (1 - (savePercent / 100))).toFixed(2));
        const saveAmount = isZeroVar ? 0 : parseFloat((listPrice * (savePercent / 100)).toFixed(2));

        return {
            ...existingPricing,
            savePercent,
            listPrice,
            saveAmount,
        };
    }

    return existingPricing;
}

export function getUpdatedPricing(pricing, newPrice = {}) {
    if (_.isEmpty(pricing)) {
        return {};
    }

    const defaultPrices = {
        regularPrice: _.get(pricing, 'regular_price', _.get(pricing, 'regularPrice', 0)),
        saveAmount: _.get(pricing, 'save_amount', _.get(pricing, 'saveAmount', 0)),
        savePercent: _.get(pricing, 'save_percent', _.get(pricing, 'savePercent', 0)),
        listPrice: _.get(pricing, 'list_price', _.get(pricing, 'listPrice', 0)),
        shipping: _.get(pricing, 'shipping', 0),
        handling: _.get(pricing, 'handling', 0),
        specialPrice: _.get(pricing, 'special_price', _.get(pricing, 'specialPrice', 0)),
        corePrice: _.get(pricing, 'core_price', _.get(pricing, 'corePrice', 0)),
        shippingFactor: _.get(pricing, 'shipping_factor', _.get(pricing, 'shippingFactor', 0)),
    };

    const updatedPrices = {
        regularPrice: _.get(newPrice, 'regular_price', null),
        saveAmount: _.get(newPrice, 'save_amount', null),
        savePercent: _.get(newPrice, 'save_percent', null),
        listPrice: _.get(newPrice, 'list_price', null),
    };

    const finalPrice = {
        ...defaultPrices,
    };

    _.each(defaultPrices, (value, key) => {
        const defaultValue = parseFloat(value);
        const newValue = parseFloat(updatedPrices[key]) || null;
        let finalValue = defaultValue;
        if (newValue && !_.isNull(newValue) && newValue > 0) {
            finalValue = newValue;
        }

        Object.assign(finalPrice, {
            [key]: parseFloat(finalValue.toFixed(2)),
        });
    });

    return finalPrice;
}

export function foo(data) {
    const result = `${data} is foo`;
    const resultFormatted = `${result} formatted`;

    return resultFormatted;
}


export function bar(data) {
    const result = `${data} is bar`;
    const resultFormatted = `${result} formatted`;

    return resultFormatted;
}


export function stripTags(str = '') {
    if ((str === null) || (str === '') || isObject(str)) return '';

    const formatted = toString(str);

    // Regular expression to identify HTML tags in
    // the input string. Replacing the identified
    // HTML tag with a null string.
    return replace(formatted, /(<([^>]+)>)/ig, '');
}

export const updateReqUrlWithVehicle = (reqUrl, vehicle) => {
    const [baseUrl, queryString] = reqUrl.split('?');
    const params = new URLSearchParams(queryString);

    params.delete('itemperpage');
    params.delete('currentpage');
    params.delete('sort');

    if (vehicle) {
        if (vehicle.model) params.set('vehicle[model]', vehicle.model);
        if (vehicle.make) params.set('vehicle[make]', vehicle.make);
        if (vehicle.year) params.set('vehicle[year]', vehicle.year);
    }

    const orderedParams = [
        ...Array.from(params).filter(([key]) => !key.startsWith('vehicle')),
        ...Array.from(params).filter(([key]) => key.startsWith('vehicle'))
    ];

    const updatedQueryString = new URLSearchParams(orderedParams).toString();
    const updatedUrl = `${baseUrl}?${updatedQueryString}`;

    return updatedUrl.replace(/%5B/g, '[').replace(/%5D/g, ']').replace(/%2F/g, '/');
};



export const getDecodedSelectedVehicle = (req: FastifyRequest) => {
    const { ["currently-selected-vehicle"]: currentSelectedVehicle = "{}" } = req?.cookies || {};
    return JSON.parse(decodeURIComponent(currentSelectedVehicle).replace(/'/g, '"'));
};