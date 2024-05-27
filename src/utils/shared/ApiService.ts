import axios, { AxiosInstance } from 'axios';
import { DOMAIN_MAPPINGS } from './domains';
import Stopwatch from './Stopwatch';
import isUrl from 'is-url';
import seoHandler from '../../modules/seo/seo.service';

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
    categoryApiUrl:string;

    /**
   * Create ApiService instance.
   */
    constructor() {
        const {
            UNSECURE_URL_GATEWAY,
            SECURE_URL_GATEWAY,
            API_GATEWAY_KEY,
            ELASTIC_GATEWAY,
            IS_BOT,
            CATEGORY_API_URL,
        } = process.env;
       
        this.domain = null;
        this.http = this._getClient();
        this.baseUrl = `${UNSECURE_URL_GATEWAY}`;
        this.securedUrl = `${SECURE_URL_GATEWAY}`;
        this.headers = { apiKey: API_GATEWAY_KEY };
        this.elasticUrl = `${ELASTIC_GATEWAY}`;
        this.isBot = IS_BOT === '1';
        this.categoryApiUrl= `${CATEGORY_API_URL}`;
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
        if (!domain) {
            throw new Error(
                '"domain" needs to be set to execute this service.',
            );
        }

        if (!operation) {
            return domain;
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
    _getClient(timeout:number|string = process.env.HTTP_CLIENT_TIMEOUT) {
        const client = axios.create({
            timeout: parseInt(timeout as string, 10),
        });

        const watch = Stopwatch.create();

        client.interceptors.request.use((config) => {
            watch.start();

            return config;
        });

        client.interceptors.response.use((response) => {

            return response;
        });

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
    _get(url, query, operation, transform, timeout = 0) {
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
                .catch(error => reject(Error(error)));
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
                .catch(error => reject(Error(error)));
        });
    }

    /**
   * If a full url is given, use that as the request url.
   * Else append baseUrl to it.
   *
   * @param {String} pageType
   * @param {Function} req
   * @param {Number} timeout
   *
   * @returns {Promise<Object>}
   */
    _getSEOResponse(req, pageType, timeout = 0) {
        const opts: Opts = { headers: { ...this.headers, 'x-instart-isbot': this.isBot ? '1' : '0' } };

        if (timeout > 0) {
            opts.timeout = timeout;
        }

        req.query.op = pageType
        return seoHandler(req).then((result: { data: { listing: object[] } }) => {
            const data = result?.data?.listing;

            return data;
        }).catch(error => Error(error));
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
