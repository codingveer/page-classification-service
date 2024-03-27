import queryString from 'qs';
import TIMEOUTS from './timeouts';
import ApiService from './ApiService';
import urls from './urls';

import WidgetTransformer, { WidgetTransformerInterface } from './WidgetTranformer';
import axios from 'axios';

export interface StrapiWidgetInterface extends ApiService {
    getByPage(page: string): Promise<object>
}
export default class StrapiWidget extends ApiService implements StrapiWidgetInterface {
    transformer: WidgetTransformerInterface;
    /**
   * Create Widget service instance.
   */
    constructor() {
        super();

        this.transformer = new WidgetTransformer();
    }

    /**
   * Get widgets for the page given.
   *
   * @param {String} page
   *
   * @returns {Promise<Object>}
   */
    getByPage(page: string): Promise<object> {
    // 
        const fn = (): Promise<object[]> => new Promise((resolve, reject) => {
            const url = `${this.baseUrl}${urls.STRAPI}`;
            const query = this._pageQuery(page);
            const options = {
                headers: this.headers,
                timeout: TIMEOUTS.WIDGETS,
            };
            // 
            axios
                .get(`${url}?${query}`, options)
                .then((response) => {
                    // 
                    const widgets = response?.data ??  null;
                    if (!widgets) {
                        return reject(
                            {
                                code: 404,
                                message: 'Widgets not found.',
                            }
                        );
                    }

                    return resolve(this.transformer.collection(widgets));
                })
                .catch((error) => {
                    return reject(
                        {
                            code: error.code,
                            message: error.message || 'Unable to process the request.',
                        },
                    );
                });
        });

        return fn()
    }

    /**
   * Construct the strapi query url for the page.
   *
   * @param {String} page
   *
   * @returns {String}
   */
    _pageQuery(page: string): string {
        return queryString.stringify({
            _sort: 'order:asc',
            active: true,
            pages_contains: page,
            sites_contains: this.getDomain(),
        }, { encode: false });
    }
}
