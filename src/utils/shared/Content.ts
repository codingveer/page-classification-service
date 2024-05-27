import queryString from 'qs';
import _ from 'lodash';
import { INTERNAL_SERVER_ERROR, NOT_FOUND } from 'http-status-codes';
import ApiService from './ApiService';
import Logger from './core/Logger';
import { urls } from './configs/services';
import { killSwitch } from './configs/services/content';
import operationKeys from './configs/services/operation-keys';
import ContentTransformer from './transformers/ContentTransformer';
import { ContentError } from './errors/classes/api';
import { config } from './configs/services/articles/index';

export default class Content extends ApiService {

    transformer: ContentTransformer;
    /**
   * Create service instance.
   */
    constructor() {
        super();

        this.transformer = new ContentTransformer();
    }

    /**
   * Get promotional banners.
   *
   * @returns {Object<Promise>}
   */
    promoBanners() {
        const operation = operationKeys.GET_PROMO_BANNERS;
        const query = queryString.stringify({
            op: operation,
            data: JSON.stringify({ site: this.getDomain(operation) }),
        }, { encode: false });

        const transform = this.transformer.banners.bind(this.transformer);

        return this._get(urls.CONTENT, query, operation, transform);
    }

    /**
   * Get contents for home page.
   *
   * @returns {Object}
   */
    forHome() {
        const operation = operationKeys.GET_CONTENTS;
        const query = queryString.stringify({
            op: operation,
            data: JSON.stringify({
                uri: '/',
                site: this.getDomain(operation),
            }),
        }, { encode: false });

        return new Promise((resolve, reject) => {
            this._get(urls.CONTENT_2, query, operation)
                .then((result:{value?}) => {
                    const { value } = result;
                    const contents = value ? this.transformer.forHome(value) : null;

                    resolve(contents);
                })
                .catch(error => reject(error));
        });
    }

    /**
   * Get pimcore articles
   *
   * @param {String} uri
   * @param {String} pageType
   * @param {Object} attributes
   *
   * @returns {Object<Promise>}
   */
    getArticles(uri, pageType, attributes) {
        const domain = this.getDomain();
        const entities = _.trim(uri, '/').split('/').join('~');
        const path = `/${domain}/${pageType}/${entities}`;
        const params = { source: 'doc', path };
        const url = this.baseUrl + urls.SEO_CONTENTS;
        const query = queryString.stringify(params);
        const opts = { headers: this.headers };

        const fn = () => new Promise((resolve, reject) => {
            this.http.get(`${url}?${query}`, opts)
                .then((response) => {
                    const data = _.get(response, 'data.results.data', null);

                    if (!data) {
                        const contentError = new ContentError(
                            NOT_FOUND,
                            'Document does not exists',
                            {},
                            {
                                url, query, opts,
                            },
                        );

                        Logger.error(contentError);

                        return resolve(this._emptyArticle(pageType, attributes));
                    }

                    const brandWidgets = this.transformer.transformBrandWidgets(data);
                    const articles = this.transformer.transformArticles(data);
                    const header = this._articleHeader(pageType, attributes);
                    const summary = this.transformer.transformSummary(data);
                    const result = {};

                    _.set(result, 'brandWidgets', brandWidgets);
                    if (this._isPublished(uri, pageType)) {
                        _.set(result, 'articles.data', articles);
                    } else {
                        const filtered = _.filter(articles, { position: -1 });
                        _.set(result, 'articles.data', filtered);
                    }

                    _.set(result, 'articles.header', header);
                    _.set(result, 'summary.data', summary);
                    _.set(result, 'metaTitle', _.get(data, 'title', ''));
                    _.set(result, 'metaDesc', _.get(data, 'description', ''));

                    return resolve(result);
                })
                .catch(error => reject(error));
        });

        return fn()
 
            .catch((error) => {
                const message = error.message || 'Unable to process the request.';
                const details = { url, query, opts };
                const contentError = new ContentError(
                    INTERNAL_SERVER_ERROR,
                    message,
                    {},
                    details,
                );

                Logger.error(contentError);

                return this._emptyArticle(pageType, attributes);
            });
    }

    /**
   * Construct article header
   *
   * @param {String} pageType
   * @param {Object} attr
   *
   * @returns {String}
   */
    _articleHeader(pageType, attr) {
        let header = '';

        if (pageType === 'category') {
            header = _.get(attr, 'tlc.tlc_category_name', '');
        } else {
            _(attr).keys().each((key) => {
                const nodeName = `${key}_name`;
                const attrValue = _.get(attr[key], nodeName, '');
                header += `${attrValue} `;
            });
        }

        header = `${header.trim()} Guides`;

        return header;
    }

    /**
   * Default value for empty article or content error
   *
   * @param {String} pageType
   * @param {Object} attributes
   *
   * @returns {Object}
   */
    _emptyArticle(pageType, attributes) {
        const header = this._articleHeader(pageType, attributes);
        const result = {};

        _.set(result, 'articles.data', []);
        _.set(result, 'articles.header', header);
        _.set(result, 'summary.data', '');
        _.set(result, 'metaTitle', '');
        _.set(result, 'metaDesc', '');

        return result;
    }

    /**
   * Default value for empty url or pae type is (boolean) true
   *
   * @param {String} url
   * @param {String} pageType
   *
   * @returns {Boolean}
   */
    _isPublished(url, pageType) {
        const killSwitches = _.get(killSwitch, 'unpublish');
        const isEnabled = _.get(killSwitches, _.toUpper(pageType), false);
        if (!isEnabled || !url || !pageType) {
            return true;
        }
        const whiteListedUrls = _.get(config, _.camelCase(pageType), []);
        const result = _.indexOf(whiteListedUrls, url);

        return result > -1;
    }
}
