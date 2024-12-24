import Promise from 'bluebird';
import { makeServiceError, makesArrayJsonApiError } from './make';

/**
 * Error handler for composite calls.
 *
 * @param {Error} error
 *
 * @returns {Promise<Object>}
 */
export function compositeErrorHandler(error) {

    return Promise.resolve({ error: makeServiceError(error) });
}

export function compositeWithCaptchaErrorHandler(error) {
    return Promise.resolve({ error: makesArrayJsonApiError(error) });
}
