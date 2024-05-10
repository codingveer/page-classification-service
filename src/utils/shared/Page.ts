import _ from 'lodash';
import queryString from 'qs';
import {
    NOT_FOUND,
    OK,
    INTERNAL_SERVER_ERROR,
    MOVED_PERMANENTLY,
    MOVED_TEMPORARILY,
} from 'http-status-codes';
import CacheInstance from '../shared/core/Cache';
import SeoApiService from './SeoApiService';
import TIMEOUTS from '../shared/configs/timeouts';
import { urls, cache } from '../shared/configs/services';
import PageTransformer from '../shared/transformers/PageTransformer';
import { PageError } from '../shared/errors/classes/api';
import Logger from '../shared/core/Logger';

export default class Page extends SeoApiService {

    cache: any;
    pageTransformer: PageTransformer;
  
    /** @interitdoc */
    constructor() {
        super();

        this.cache = CacheInstance;
        this.pageTransformer = new PageTransformer();
    }

    /**
   * Get page data.
   *
   * @param {String} uri
   * @param {String} tid
   *
   * @returns {Object<Promise>}
   */
    getData(uri, tid) {
        const params: any = {
            site: this.getDomain(),
            request_url: uri,
            tid,
        };

        if (/^\/details/.test(uri)) {
            params.pdppla = 1;
        }

        const query = queryString.stringify(params, { encodeValuesOnly: true });
        const cacheKey = `get_page_type_${this.cache.generateKey(JSON.stringify(params))}`;

        const fn = () => new Promise((resolve, reject) => {
            const url = `${this.baseUrl}${urls.PAGE_TYPE}`;
            const options = {
                headers: this.headers,
                timeout: TIMEOUTS.SEO_NEXUS,
            };

            this.http.get(`${url}?${query}`, options)
                .then((result) => {
                    const response = _.get(result, 'data.results', null);
                    const statusCode = _.parseInt(response.status_code);
                    if (
                        _.isNull(response)
            || _.isUndefined(response)
            || (
                !_.isUndefined(response.status_code)
              && (
                  !_.includes([
                      OK,
                      MOVED_PERMANENTLY,
                      MOVED_TEMPORARILY,
                  ], statusCode)
              )
            )
                    ) {
                        return reject(
                            new PageError(
                                NOT_FOUND,
                                'Page not found.',
                                {},
                                { response },
                            ),
                        );
                    }

                    if (statusCode === OK && (!response.page_type || _.isNull(response.page_type))) {
                        return reject(
                            new PageError(
                                INTERNAL_SERVER_ERROR,
                                'Invalid or missing page_type field.',
                                {},
                                { response },
                            ),
                        );
                    }

                    let articleHeading = '';

                    if (response.page_type === 'category') {
                        articleHeading = _.get(response, 'attributes.tlc.tlc_category_name', '');
                    } else {
                        _(response.attributes).keys().each((key) => {
                            const nodeName = `${key}_name`;
                            const attrValue = _.get(response.attributes[key], nodeName, '');
                            articleHeading += `${attrValue} `;
                        });
                    }

                    _.set(response, 'brandWidgets', this.pageTransformer.transformBrandWidgets(response));
                    _.set(response, 'articles.data', this.pageTransformer.transformArticles(response));
                    _.set(response, 'articles.header', `${articleHeading.trim()} Guides`);
                    _.set(response, 'summary.data', this.pageTransformer.transformElement(response, 'summary'));

                    return resolve(response);
                })
                .catch((error) => {
                    const response = _.get(error, 'response', {});
                    const results = _.get(response, 'data.results.error', null);
                    if (results) {
                        Logger.error('Service request responded with error.', {
                            url, query, options, results,
                        });

                        return resolve(results);
                    }

                    let code = INTERNAL_SERVER_ERROR;
                    const message = error.message || 'Unable to process the request.';

                    code = _.get(response, 'status', code);

                    if (!_.isNumber(code) || code === NOT_FOUND) {
                        code = INTERNAL_SERVER_ERROR;
                    }

                    return reject(
                        new PageError(
                            code,
                            message,
                            {},
                            {
                                url, query, options,
                            },
                        ),
                    );
                });
        });

        return this.cache.remember(cacheKey, cache.GET_PAGE_TYPE, fn);
    }
}
