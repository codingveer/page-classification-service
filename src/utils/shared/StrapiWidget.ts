import queryString from 'qs';
import TIMEOUTS from './timeouts';
import ApiService from './ApiService';
import urls from './urls';

import WidgetTransformer from './WidgetTranformer';
import axios from 'axios';

export default class StrapiWidget extends ApiService {
    transformer: any;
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
   * @returns {Promise<Object}
   */
    getByPage(page) {
    // debugger
        const fn = () => new Promise((resolve, reject) => {
            const url = `${this.baseUrl}${urls.STRAPI}`;
            const query = this._pageQuery(page);
            const options = {
                headers: this.headers,
                timeout: TIMEOUTS.WIDGETS,
            };
            // debugger
            axios
                .get(`${url}?${query}`, options)
                .then((response) => {
                    // debugger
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
                    const customCode = error.code || null;

                    return reject(
                        {
                            code: error.code,
                            message: error.message || 'Unable to process the request.',
                        },
                    );
                });
        });
        // fn().then(resp => {
        //   console.log('xx', resp)
        // }).catch(error => {
        //   console.log('xx', error)
      
        // })

        return fn()
    }

    /**
   * Construct the strapi query url for the page.
   *
   * @param {String} page
   *
   * @returns {String}
   */
    _pageQuery(page) {
        return queryString.stringify({
            _sort: 'order:asc',
            active: true,
            pages_contains: page,
            sites_contains: this.getDomain(),
        }, { encode: false });
    }
}
