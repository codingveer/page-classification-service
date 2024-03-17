/* eslint-disable implicit-arrow-linebreak */
/* eslint-disable arrow-parens */
import uuid from 'uuid';
import { INTERNAL_SERVER_ERROR, NOT_FOUND } from 'http-status-codes';
import { isEmpty } from 'lodash';
import ApiService from './ApiService';
import CacheInstance from '../core/Cache';
import { cache } from '../configs/services';
import Logger from '../core/Logger';
import config from '../configs/services/shipping-options';

import ShippingExpectationsTransformer from '../transformers/ShippingOptionsTransformer';
import { makeHttpClientError } from '../errors/make';
import { ShippingOptionsError } from '../errors/classes/api';

/*
RESULT { data:
   [ { SKU: 'erer',
       brand_text: '',
       delivery_date: '',
       source_zipcode: '',
       vendor_name: '',
       service_level: '',
       lead_time: '',
       transit_days: '',
       stock: '',
       status: 'Fail',
       errmsg:
        'Some required parameters are missing / with No values / Invalid values: brandtext' } ] }
*/

export default class ShippingOptions extends ApiService {
    constructor() {
        super();
        this.transformer = new ShippingExpectationsTransformer();
        this.config = config;
        this.cache = CacheInstance;
        this.orderId = `SERP-${uuid.v4()}`;
    }

    setOrderId(orderId) {
        if (orderId && this.config.merchantIdPrefix) {
            this.orderId = `${this.config.merchantIdPrefix}${orderId}`;
        } else {
            this.orderId = `SERP-${uuid.v4()}`;
        }
    }

    getEstimatedDeliveryDatesInBatch({
        zip, methods, items, exp, buffereta,
    }) {
        const maxBatchSize = process.env.SHIPPING_EXPECTATIONS_MAX_BATCH_SIZE || 6;

        return Promise.all(
            items.slice(0, maxBatchSize).map(({ sku, brand, qty }) =>
                this.getEstimatedDeliveryDates({
                    exp,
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
        const key = `shipping_options_${this.cache.generateKey({
            zip, method, sku, brand, qty, buffereta,
        })}`;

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

            return this.cache.remember(key, cache.GET_SHIPPING_OPTIONS, async () => {
                const result = await this._sendRequest(url, body);

                return this.transformer.transformEstimatedDeliveryDate(result && result.data);
            });
        } catch (e) {
            Logger.error(makeHttpClientError(e));

            return this.transformer.transformEstimatedDeliveryDate(null);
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

            if (!data || isEmpty(data)) {
                throw new ShippingOptionsError(
                    NOT_FOUND,
                    'No shipping options for product(s) requested.',
                    {},
                    { data },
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
            throw new ShippingOptionsError(
                error.code || INTERNAL_SERVER_ERROR,
                error.message || 'Unable to process the request.',
                {},
                internal,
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

        return `${date.getYear() + 1900 || ''}-${date.getMonth() + 1
      || ''}-${date.getDate()} ${date.getUTCHours()}:${date.getUTCMinutes()}:${date.getUTCSeconds()} UTC`;
    }
}
