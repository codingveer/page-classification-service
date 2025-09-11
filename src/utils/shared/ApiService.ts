import axios, { AxiosInstance } from 'axios';
import { DOMAIN_MAPPINGS } from './domains';
import Stopwatch from './Stopwatch';
import isUrl from 'is-url';

interface Opts {
    headers: object,
    timeout?: number,
    'x-instart-isbot'?: string
}

export default class ApiService {
    domain: string | null;
    http: AxiosInstance;

    securedUrl: string;
    headers: object;
    elasticUrl: string;
    isBot: boolean
    baseUrl: string;
    categoryApiUrl: string;

    /**
     * Generic error logging helper for ApiService
     * @param {string} method - The method name where the error occurred
     * @param {any} error - The error object
     * @param {object} context - Additional context data
     */
    protected _logApiError(method: string, error: any, context: any = {}) {
        const baseContext = {
            service: this.constructor.name,
            method,
            timestamp: new Date().toISOString(),
            ...context
        };

        if (error.response?.status === 404) {
            console.warn(`[404 ERROR] ${this.constructor.name}: Resource not found`, {
                ...baseContext,
                statusCode: 404,
                url: error.config?.url,
                responseData: error.response?.data
            });
        } else if (error.response?.status === 429) {
            console.warn(`[429 ERROR] ${this.constructor.name}: Rate limited`, {
                ...baseContext,
                statusCode: 429,
                url: error.config?.url,
                responseData: error.response?.data
            });
        } else {
            console.error(`[ERROR] ${this.constructor.name}: Unexpected error`, {
                ...baseContext,
                error: error.message,
                statusCode: error.response?.status,
                url: error.config?.url
            });
        }
    }

    /**
   * Create ApiService instance.
   */
    constructor() {
        const {
            SECURE_URL_GATEWAY,
            API_GATEWAY_KEY,
            IS_BOT
        } = process.env;

        this.domain = null;
        this.http = this._getClient();
        this.baseUrl = `${SECURE_URL_GATEWAY}`;
        this.securedUrl = `${SECURE_URL_GATEWAY}`;
        this.headers = { apiKey: API_GATEWAY_KEY };
        this.elasticUrl = `${SECURE_URL_GATEWAY}`;
        this.isBot = IS_BOT === '1';
        this.categoryApiUrl = `${SECURE_URL_GATEWAY}`;
    }



    /**
   * Domain getter.
   * If an operation is passed, the method will look into the
   * "configs/services/domains" mapping file and return the specific
   * domain that returns desired result for the operation.
   *
   * @param {String} operation
   *
   * @returns {String}
   *
   * @throws {Error}
   */
    getDomain(operation?: string) {
        const { domain } = this;
        // if (!domain) {
        //     throw new Error(
        //         '"domain" needs to be set to execute this service.',
        //     );
        // }

        if (!operation) {
            return "carparts.com";
        }

        if (!DOMAIN_MAPPINGS[domain] || !DOMAIN_MAPPINGS[domain][operation]) {
            throw new Error(
                `Unknown ${domain} mapping. (external operation ${operation})`,
            );
        }

        return DOMAIN_MAPPINGS[domain][operation];
    }

    /**
   * Create a custom HTTP client.
   *
   * @param {Number} [timeout=process.env.HTTP_CLIENT_TIMEOUT]
   *
   * @returns {axios}
   */
    _getClient(timeout: number | string = process.env.HTTP_CLIENT_TIMEOUT) {
        const client = axios.create({
            timeout: parseInt(timeout as string, 10),
        });

        const watch = Stopwatch.create();

        client.interceptors.request.use((config) => {
            watch.start();

            return config;
        });

        client.interceptors.response.use(
            (response) => {
                const duration = watch.stop();
                console.log(`[HTTP RESPONSE] ${response.config.method?.toUpperCase()} ${response.config.url} - ${response.status}`, {
                    service: 'ApiService',
                    method: response.config.method?.toUpperCase(),
                    url: response.config.url,
                    status: response.status,
                    duration: `${duration}ms`,
                    timestamp: new Date().toISOString()
                });
                return response;
            },
            (error) => {
                const duration = watch.stop();

                // Log HTTP errors with detailed context
                if (error.response) {
                    console.error(`[HTTP ERROR] ${error.config?.method?.toUpperCase()} ${error.config?.url} - ${error.response.status}`, {
                        service: 'ApiService',
                        method: error.config?.method?.toUpperCase(),
                        url: error.config?.url,
                        status: error.response.status,
                        statusText: error.response.statusText,
                        responseData: error.response.data,
                        duration: `${duration}ms`,
                        timestamp: new Date().toISOString()
                    });
                } else if (error.request) {
                    console.error(`[HTTP NETWORK ERROR] ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
                        service: 'ApiService',
                        method: error.config?.method?.toUpperCase(),
                        url: error.config?.url,
                        error: error.message,
                        code: error.code,
                        duration: `${duration}ms`,
                        timestamp: new Date().toISOString()
                    });
                } else {
                    console.error(`[HTTP CONFIG ERROR] ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
                        service: 'ApiService',
                        method: error.config?.method?.toUpperCase(),
                        url: error.config?.url,
                        error: error.message,
                        duration: `${duration}ms`,
                        timestamp: new Date().toISOString()
                    });
                }

                return Promise.reject(error);
            }
        );

        return client;
    }

    /**
   * Set domain for the current class.
   *
   * @param {String} domain
   *
   * @returns {Self}
   */
    setDomain(domain: string) {
        this.domain = domain;

        return this;
    }

    /**
   * Set the base url for the current class.
   *
   * @param {String} url
   *
   * @returns {Self}
   */
    setUrl(url) {
        this.baseUrl = url;

        return this;
    }

    /**
   * Set authorization header
   *
   * @param {String} key
   * @param {String} value
   *
   * @returns {Self}
   */
    setHeader(key, value) {
        this.headers[key] = value;

        return this;
    }
    /**
   * Generic get call to hydra.
   * If a full url is given, use that as the request url.
   * Else append baseUrl to it.
   *
   * @param {String} url
   * @param {String} query
   * @param {String} operation
   * @param {Function} transform
   * @param {Number} timeout
   *
   * @returns {Promise<Object>}
   */
    _get(url, query, operation, transform = null, timeout = 0) {
        const requestUrl = isUrl(url) ? url : this.baseUrl + url;
        const opts: Opts = { headers: this.headers };

        if (timeout > 0) {
            opts.timeout = timeout;
        }

        return new Promise((resolve, reject) => {
            this.http
                .get(`${requestUrl}?${query}`, opts)
                .then(response => this._extractResult(response, operation))
                .then((result) => {
                    if (result instanceof Error) {
                        return reject(result);
                    }
                    const data = transform ? transform(result) : result;

                    return resolve(data);
                })
                .catch(error => {
                    // Use the generic error logging helper
                    this._logApiError('_get', error, {
                        url: requestUrl,
                        query,
                        operation,
                        headers: error.config?.headers
                    });

                    // Handle specific HTTP status codes gracefully
                    if (error.response?.status === 404) {
                        return resolve(null); // Return null for 404s instead of rejecting
                    }

                    if (error.response?.status === 429) {
                        return resolve(null); // Return null for rate limiting instead of rejecting
                    }

                    return reject(Error(error));
                });
        });
    }

    /**
   * Generic get call to elastic search.
   * If a full url is given, use that as the request url.
   * Else append baseUrl to it.
   *
   * @param {String} pageType
   * @param {Function} req
   * @param {Number} timeout
   *
   * @returns {Promise<Object>}
   */
    _getELS(url, operation, query, transform, timeout = 0) {
        const requestUrl = isUrl(url) ? url : this.elasticUrl + url;
        const opts: Opts = { headers: { ...this.headers, 'x-instart-isbot': this.isBot ? '1' : '0' } };

        if (timeout > 0) {
            opts.timeout = timeout;
        }

        return new Promise((resolve, reject) => {
            this.http
                .get(`${requestUrl}${operation}${query ? `?${query}` : ''}`, opts)
                .then((result) => {
                    const data = transform ? transform(result) : result;
                    return resolve(data);
                })
                .catch(error => {
                    // Use the generic error logging helper
                    this._logApiError('_get', error, {
                        url: requestUrl,
                        query,
                        operation,
                        headers: error.config?.headers
                    });

                    // Handle specific HTTP status codes gracefully
                    if (error.response?.status === 404) {
                        return resolve(null); // Return null for 404s instead of rejecting
                    }

                    if (error.response?.status === 429) {
                        return resolve(null); // Return null for rate limiting instead of rejecting
                    }

                    return reject(Error(error));
                });
        });
    }

    /**
   * Generic post request.
   *
   * @param {String} url
   * @param {Object} data
   * @param {Number} [timeout=0]
   *
   * @returns {Promise<Object>}
   */
    _post(url, data, timeout = 0) {
        const requestUrl = isUrl(url) ? url : this.baseUrl + url;
        const opts: Opts = { headers: this.headers };

        if (timeout > 0) {
            opts.timeout = timeout;
        }

        return new Promise((resolve, reject) => {
            this.http
                .post(requestUrl, data, opts)
                .then(response => resolve(response))
                .catch(error => reject(Error(error)));
        });
    }

    /**
   * Create a transformer that accepts domain to
   * append "image" key to the item.
   *
   * @param {Object} transformer
   * @param {String} method
   *
   * @returns {Function}
   */
    _transformerWithImage(transformer, method) {
        return data => transformer[method].call(transformer, data, this.getDomain());
    }

    /**
   * Attempt to extract the result from the response body of hydra call.
   * Will return an instance of Error if something is wrong with the result.
   *
   * @param {Object} response
   * @param {String} resultKey
   *
   * @returns {Object|Array|Error}
   */
    _extractResult(response, resultKey) {
        const { data } = response;

        if (data._callstatus.status === 'error') {
            const message = data._callstatus.error_message;
            const code = data._callstatus.error_code;

            return new Error(message, code);
        }

        if (!data._payload) {
            return new Error('Payload is empty please check the parameters.');
        }

        const result = data._payload.result[resultKey];

        if (resultKey === 'urlSourceLookup') {
            return data._payload.result.data;
        }

        if (resultKey === 'getTaxCost') {
            return data._payload.result;
        }

        // if (errors[result] !== undefined) {
        //   return Error(result);
        // }

        return result;
    }


}
