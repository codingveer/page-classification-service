import axios, { AxiosInstance } from 'axios';
import { DOMAIN_MAPPINGS } from './domains';
import Stopwatch from './Stopwatch';


export default class ApiService {
    domain: string | null;
    http: AxiosInstance;
    baseUrl: string;
    securedUrl: string;
    headers: object;
    /**
   * Create ApiService instance.
   */
    constructor() {
        const {
            UNSECURE_URL_GATEWAY,
            SECURE_URL_GATEWAY,
            API_GATEWAY_KEY,
        } = process.env;

        this.domain = null;
        this.http = this._getClient();
        this.baseUrl = `${UNSECURE_URL_GATEWAY}`;
        this.securedUrl = `${SECURE_URL_GATEWAY}`;
        this.headers = { apiKey: API_GATEWAY_KEY };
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
    _getClient(timeout = process.env.HTTP_CLIENT_TIMEOUT) {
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

}
