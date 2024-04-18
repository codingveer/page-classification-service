import {v4} from 'uuid';
import ApiService from '../../utils/shared/ApiService';
import timeouts from '../../utils/shared/timeouts';
import ShippingOptionsTransformer, { ShippingOptionsTransformerInterface } from './shippingOptions.helper';
import BaseController from '../../utils/shared/BaseController';
import { GetEstimatedDeliveryDatesResponse } from './shippingOptions.type';

export interface ShippingOptionsInterface {
    getEstimatedDeliveryDates({
        zip, methods, sku, brand, qty, buffereta,
    }): Promise<GetEstimatedDeliveryDatesResponse>;
    getEstimatedDeliveryDatesInBatch({
        zip, methods, items, buffereta,
    })
}

export  class ShippingOptions extends ApiService implements ShippingOptionsInterface {
    orderId: string;
    config: {
        baseUrl: string, 
        clientId:string, 
        maxBatchSize: string,
        timeout: number, 
        merchantIdPrefix: string, 
    }
    transformer: ShippingOptionsTransformerInterface;
    constructor() {
        super();
        this.transformer = new ShippingOptionsTransformer();
        this.orderId = `SERP-${v4()}`;
        this.config = {
            baseUrl: process.env.SHIPPING_EXPECTATIONS_API_URL,
            clientId: process.env.SHIPPING_EXPECTATIONS_CLIENT_ID,
            maxBatchSize: process.env.SHIPPING_EXPECTATIONS_MAX_BATCH_SIZE,
            timeout: timeouts.SHIPPING_EXPECTATIONS,
            merchantIdPrefix: process.env.MERCHANT_ID_PREFIX,
        }
    }

    getEstimatedDeliveryDatesInBatch({
        zip, methods, items, buffereta,
    }) {
        const maxBatchSize = process.env.SHIPPING_EXPECTATIONS_MAX_BATCH_SIZE || 6;

        return Promise.all(
            items.slice(0, maxBatchSize).map(({ sku, brand, qty }) =>
                this.getEstimatedDeliveryDates({
                    zip,
                    methods,
                    sku,
                    brand,
                    qty,
                    buffereta,
                })),
        );
    }

    async getEstimatedDeliveryDates({
        zip, methods, sku, brand, qty, buffereta,
    }) {
        const _methods = methods instanceof Array ? methods : [methods];

        const requests = _methods.map((method) => {
            const params = {
                zip,
                method,
                sku,
                brand,
                qty,
                buffereta,
            };

            return this._getEstimatedDeliveryDate(params);
        });

        const results = await Promise.all(requests);

        return this.transformer.transformSingleItemShippingOptions(
            sku,
            brand,
            results.map((result, index) => ({
                ...result,
                sku,
                brandText: brand,
                serviceLevel: _methods[index],
            })),
        );
    }

    async _getEstimatedDeliveryDate({
        zip, method, sku, brand, qty, buffereta,
    }) {

        const body = this._getReqBody({
            zip,
            method,
            items: [
                {
                    sku,
                    quantity: qty,
                    brandtext: brand,
                    listprice: 0.01,
                },
            ],
            buffereta,
        });

        const { baseUrl } = this.config;
        const url = `${baseUrl}/getEstimateShipDate`;

        try {
            if (this.orderId && this.orderId.startsWith(this.config.merchantIdPrefix)) {
                const result = await this._sendRequest(url, body);

                return this.transformer.transformEstimatedDeliveryDate(result && result.data);
            }


            const result = await this._sendRequest(url, body);

            return this.transformer.transformEstimatedDeliveryDate(result && result.data);
        } catch (e) {
            this.transformer.transformEstimatedDeliveryDate(null);
            throw new Error(e)
        }
    }

    async _sendRequest(url, body) {
        const { timeout } = this.config;
        const options = {
            timeout,
        };

        try {
            const result = await this.http.post(url, body, options);
            const { data } = result;

            if (!data) {
                throw new Error(
                    'No shipping options for product(s) requested.',
                );
            }

            return result;
        } catch (error) {
            const internal = {
                url,
                options,
                body,
            };

            if (error.internal) {
                Object.assign(internal, { ...error.internal });
            }
            throw new Error(
                error
            );
        }
    }

    _getReqBody({
        zip, method, items, buffereta,
    }) {
        const { clientId } = this.config;
        const iat = this._getIat();

        return {
            data: {
                iat,
                client_id: clientId,
                order_info: {
                    zipcode: zip,
                    merchant_order_id: this.orderId,
                    shipping_method: method,
                },
                items,
                ab_test: {
                    buffer_eta: buffereta,
                },
            },
        };
    }

    _getIat() {
        const date = new Date();

        return `${date.getFullYear() + 1900 || ''}-${date.getMonth() + 1
            || ''}-${date.getDate()} ${date.getUTCHours()}:${date.getUTCMinutes()}:${date.getUTCSeconds()} UTC`;
    }
}

export default class ShippingOptionsController extends BaseController {

    shippingOptions: ShippingOptionsInterface;
    constructor() {
        super();
        this.shippingOptions = new ShippingOptions();
    }

    /**
     * Function to get default option set.
     *
     * @param {Object} request
     * @param {Object} response
     *
     * @return {Object} response
     */
    async getEstimatedDeliveryDates(request, response) {
        const result = await this.shippingOptions.getEstimatedDeliveryDates(request.query);

        return response.withData(result);
    }

    async getEstimatedDeliveryDatesInBatch(request, response) {
        const result = await this.shippingOptions.getEstimatedDeliveryDatesInBatch(request.body);

        return response.withData(result);
    }
}

