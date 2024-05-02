import { PricingResponse, UpdatePriceObject } from '../../modules/recommendation/recommendation.type';
import ApiService from './ApiService';
import TIMEOUTS from './timeouts';

export interface RTPI extends ApiService  {
    getPrices(productId: string[]): Promise<UpdatePriceObject>;
    getUpdatedPrices(id: string[], domain: string): Promise<UpdatePriceObject>  
}

export default class Rtpi extends ApiService implements RTPI {
    /**
   * Get updated prices.
   *
   * @param {Array|Integer} productId
   *
   * @returns {Object<Promise>}
   */
    getPrices(productId: string[]): Promise<UpdatePriceObject> {
        return new Promise((resolve, reject) => {
            const url = `${this.baseUrl}${'/PriceInventory/v1/checkInventories'}`;
            const body = {
                site: this.getDomain(),
                product_id: this._prepareIds(productId),
                type: '',
            };
            const options = {
                headers: this.headers,
                timeout: TIMEOUTS.RTPI,
            };

            this.http.post(url, body, options)
                .then((response: Partial<PricingResponse>) => {
                    const data = response?.data?.data ??  null
                    if (!data) {
                        return reject(
                            {
                                code: 400,
                                message: 'Price not available.'
                            }
                        );
                    }

                    return resolve(data);
                })
                .catch((error: {code: number, message: string}) => reject(
                    {
                        code:error.code || 405,
                        message: error.message || 'Price not available.',
                    }
                ));
        });
    }

    /**
   * Prepare id if it will be passed as multiple or single.
   *
   * @param {Array|Integer} ids
   *
   * @return {String}
   */
    _prepareIds(id: string[] | string) {
        let ids = id;

        if (Array.isArray(ids)) {
            ids = ids.join('|');
        }

        return ids;
    }

    getUpdatedPrices(id: string[], domain: string): Promise<UpdatePriceObject> {
        return this.setDomain(domain).getPrices(id);
    }
}
