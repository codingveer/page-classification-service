import { forEach, isUndefined, pick } from 'lodash';
import HTTP from 'http-status-codes';
import ApiError from './classes/ApiError';
import errors from '../configs/errors';
import NoResultError from './classes/NoResultError';
import Logger from '../core/Logger';
import { Error } from '../../helpers/common.type';

/**
 * Create a custom error based on the error code.
 *
 * @param {String|Integer} code
 *
 * @returns {ApiError}
 */
export function makeError(code) {
    if (!isUndefined(errors[code])) {
        const { message, status, class: ApiErrorClass } = errors[code];

        return new ApiErrorClass(message, code, status);
    }

    return new NoResultError(`Unknown response code: ${code}.`);
}

/**
 * Create a json error.
 *
 * @param {String} message
 * @param {Integer} status
 * @param {String|Integer} errorCode
 *
 * @returns {Object}
 */
export function makeJsonError(message, status, errorCode = null) {
    const code = errorCode || status;

    return { message, status, code };
}

/**
 * Create a json error.
 *
 * @param {String} message
 * @param {Integer} status
 * @param {String|Integer} errorCode
 *
 * @returns {Object}
 */
export function makeServiceError(error) {
    const {
        message,
        code,
        status,
        name,
        body,
    } = error;

    const partial = pick(body, 'partial');

    const response = {
        message,
        code,
        status,
        name,
        body: partial,
    };

    return response;
}


/**
 * Make an array of json error out of the error instance
 *
 * @param {Error{Array}} err
 *
 * @returns {Object}
 */
export function makeJsonArrayError(err) {
    const objArray = [];

    forEach(err, (error) => {
        objArray.push({
            message: error.message,
            status: error.status,
            code: error.status,
            title: error.title,
        });
    });

    return objArray;
}

/**
 * Make a json error out of the error instance.
 *
 * @param {Error} error
 *
 * @returns {Object}
 */
export function makesJsonApiError(error: Error) {
    if (error instanceof ApiError) {
        return makeJsonError(error.message, error.status, error.code);
    }

    return makeJsonError(error.message, HTTP.INTERNAL_SERVER_ERROR);
}

/**
 * Make a json error response out of an array of error instance
 *
 * @param {Array{Error}} error
 */
export function makesArrayJsonApiError(error) {
    if (!Array.isArray(error)) {
        return makesJsonApiError(error);
    }

    return makeJsonArrayError(error);
}

/**
 * Do create http client ApiError.
 *
 * @export
 * @param {string} message
 * @param {string|integer} code
 * @param {integer} status
 * @param {*} error
 *
 * @returns {ApiError}
 */
export function _createClientApiError(message, code, status, error) {
    if (error.config) {
        const {
            url,
            method,
            headers,
            timeout,
        } = error.config;

        Logger.error(`HTTP request error: ${message}`, {
            url,
            method,
            headers,
            timeout,
            code,
            status,
        });
    }

    return new ApiError(message, code, status);
}

/**
 * Extract error node from response data.
 *
 * @param {Object} error
 *
 * @returns {ApiError}
 */
function _makeResponseClientError(error) {
    const { results } = error.response.data;

    return _createClientApiError(
        results.error.message,
        results.error.custom_code,
        results.error.status_code,
        error,
    );
}

/**
 * Make a client http error out of the error instance.
 *
 * @param {Error} error
 *
 * @returns {ApiError}
 */
export function makeHttpClientError(error) {
    if (error.response && error.response.data && error.response.data.results) {
        return _makeResponseClientError(error);
    }

    const errorResponse = error.response || error;
    const {
        statusMessage,
        statusText,
        statusCode,
        code,
        status,
        message,
    } = errorResponse;

    let errorStatus = statusCode || status || HTTP.INTERNAL_SERVER_ERROR;
    const errorMessage = statusMessage || statusText || message || 'Internal error!';
    const errorCode = code || errorStatus || HTTP.INTERNAL_SERVER_ERROR;

    if (errorCode === 'ETIMEDOUT' || errorCode === 'ECONNABORTED') {
        errorStatus = HTTP.REQUEST_TIMEOUT;
    }

    return _createClientApiError(errorMessage, errorCode, errorStatus, error);
}
