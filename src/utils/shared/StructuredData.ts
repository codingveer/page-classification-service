import queryString from 'qs';
import _ from 'lodash';
import { BAD_REQUEST, EXPECTATION_FAILED } from 'http-status-codes';
import ApiService from './ApiService';
import TIMEOUTS from './configs/timeouts';
import { StructuredDataError } from './errors/classes/api';
import Logger from './core/Logger';

import {
    operationKeys,
    urls,
    turnto,
} from './configs/services';


export default class StructuredData extends ApiService {
    siteProtocol: string;

    /** @inheritdoc */
    constructor() {
        super();

        this.siteProtocol = 'https://www.';
        this.http = this._getClient(TIMEOUTS.TURNTO);
    }

    /**
     * Generic error logging helper for StructuredData service
     * @param {string} method - The method name where the error occurred
     * @param {any} error - The error object
     * @param {object} context - Additional context data
     */
    private _logError(method: string, error: any, context: any = {}) {
        const baseContext = {
            service: 'StructuredData',
            method,
            timestamp: new Date().toISOString(),
            ...context
        };

        const fullUrl = error.config?.baseURL ? `${error.config.baseURL}${error.config.url}` : error.config?.url;

        if (error.response?.status === 404) {
            const logData = {
                ...baseContext,
                statusCode: 404,
                url: fullUrl,
                responseData: error.response?.data
            };
            console.warn(`[404 ERROR] StructuredData: Resource not found ${JSON.stringify(logData)}`);
        } else if (error.response?.status === 429) {
            const logData = {
                ...baseContext,
                statusCode: 429,
                url: fullUrl,
                responseData: error.response?.data
            };
            console.warn(`[429 ERROR] StructuredData: Rate limited ${JSON.stringify(logData)}`);
        } else {
            const logData = {
                ...baseContext,
                error: error.message,
                statusCode: error.response?.status,
                url: fullUrl
            };
            console.error(`[ERROR] StructuredData: Unexpected error ${JSON.stringify(logData)}`);
        }
    }

    /**
   * Generate the structured data based from the params submitted
   *
   * @param {Object} params
   *
   * @return {Array{Object}}
   */
    generate(params) {
        const data= []
        if ('BreadcrumbList' in params
      && (!_.isEmpty(params.BreadcrumbList) && !('error' in params.BreadcrumbList))) {
            data.push(this._getBreadcrumbList(params.BreadcrumbList));
        }

        if ('WebPage' in params
      && (!_.isEmpty(params.WebPage) && !('error' in params.WebPage))) {
            data.push(this._getWebPage(params.WebPage));
        }

        if ('Organization' in params
      && (!_.isEmpty(params.Organization) && !('error' in params.Organization))) {
            data.push(this._getOrganization(params.Organization));
        }

        if ('Product' in params
      && (!_.isEmpty(params.Product) && !('error' in params.Product))) {
            const isSkuDetail = _.get(params, '_complete', false);
            const ratings = _.get(params, '_ratings', []);
            const title = _.get(params, '_meta.title', {});
            data.push(this._getProduct(params.Product, ratings, title, isSkuDetail));
        }

        return data;
    }

    /**
   * Get the Ratings of the products based from the Product ID's
   *
   * @param {Array} ids - Compose of Product Id's
   *
   * @return {Array{Object}}
   */
    async getRatings(ids, uri = false, url) {
        const fn = async () => {
            try {
                if (_.isEmpty(ids)) {
                    throw new StructuredDataError(
                        BAD_REQUEST,
                        'No ids passed in the request.',
                        {},
                        { ids, uri },
                    );
                }

                const res = await Promise.all(this._aggregateRatingCalls(ids))

                return res && Object.values(res).map(result => result);
            } catch (error) {
                // Use the generic error logging helper
                this._logError('getRatings', error, {
                    ids: ids.join(','),
                    uri
                });

                // Handle specific HTTP status codes gracefully
                if (error.response?.status === 404) {
                    return null; // Return null for 404s instead of throwing
                }

                if (error.response?.status === 429) {
                    return null; // Return null for rate limiting instead of throwing
                }

                Logger.error(
                    new StructuredDataError(
                        error.code || EXPECTATION_FAILED,
                        error.message || 'Unable to process the request.',
                        {},
                        { ids, uri, url },
                    ),
                );

                return null;
            }
        };

        const ratings = await fn();

        return ratings;
    }

    /**
   * Aggregate Rating Service calls.
   *
   * @param {Array} ids
   *
   * @return {Array}
   */
    _aggregateRatingCalls(ids) {
        const promises = [];
        const url = `${turnto.URL}${urls.RATINGS}`;
        // Retrieve ID per batch of 20
        do {
            const promise = this._getRequestPromise(ids, url);
            promises.push(promise);
        } while (ids.length > 0);

        return promises;
    }

    /**
   * Instantiate a Promise for the turnto api request
   *
   * @param {Array} ids
   * @param {String} url
   *
   * @return {Promise{Object}}
   */
    _getRequestPromise(ids, url) {
        const newIds = ids.splice(0, 20); // Get the first 20 item in the array
        const query = queryString.stringify({
            sku: newIds.join(','),
            locale: 'en_US',
        }, { encode: false });

        const options = {
            headers: {
                Authorization: `Bearer ${turnto.KEY}`,
            },
        };

        return this.http.get(`${url}?${query}`, options);
    }

    /**
   * Get the webpage Structured Data
   *
   * @param {Object} params
   *
   * @return {Object}
   */
    _getWebPage(params) {
        return {
            WebPage: {
                '@type': 'WebPage',
                name: _.get(params, 'header'),
            },
        };
    }

    /**
   * Get the Breadcrumb Structured Data
   *
   * @param {Array} params - Compose of Product Id's
   *
   * @return {Object}
   */
    _getBreadcrumbList(params) {
        if (params === undefined) {
            return {
                '@context': 'https://schema.org/',
                '@type': 'BreadcrumbList',
            };
        }

        const itemList = [];
        let count = 1;

        _.forEach(params, (item) => {
            itemList.push({
                position: count,
                '@type': 'ListItem',
                name: item.text,
                item: this.siteProtocol
          + this.getDomain(operationKeys.GET_TURNTO_RATING)
          + (item.value ? item.value : ''),
            });

            count += 1;
        });

        return {
            '@context': 'https://schema.org/',
            '@type': 'BreadcrumbList',
            itemListElement: itemList,
        };
    }

    /**
   * Retrieve the Organization Structured data from the Meta Parameter in Strapi Widget
   *
   * @param {Array} params
   *
   * @return {Object}
   */
    _getOrganization(params) {
        let details = {};

        _.forEach(params, (item) => {
            if (item.name === 'Category') {
                const structuredData = _.get(item, 'apiDetails.props.structuredData');
                if (_.isArray(structuredData) && !_.isEmpty(structuredData)) {
                    // Add each structuredData item as a separate property of the details object
                    _.forEach(structuredData, (dataItem, index) => {
                        // Using index to create unique keys for each item
                        details[`structuredData_${index}`] = dataItem;
                    });
                }
                // Merge jsonld into the details object (outside the structuredData loop)
                details = _.merge(details, item.apiDetails.props.jsonld);

                return false;
            }

            return true;
        });

        return details;
    }

    /**
   * Get the Product Node Structured Data
   *
   * @param {Array} params
   * @param {Array} ratings
   * @param {Bool} isSku - Identify if the product contains a single SKU (PDP)
   *
   * @return {Array{Object}}
   */
    _getProduct(param, ratings, title, isSku = false) {
        if (param === undefined) {
            return {
                '@context': 'https://schema.org',
                '@type': 'Product',
            };
        }

        const result = {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: (isSku ? _.get(param, 'skuTitle', title) : title),
            offers: (isSku ? this._getSkuOffer(param) : this._getOffers(param)),
        };

        const aggregateRate = this._getAggregateRating(ratings, isSku);

        if (!_.isEmpty(aggregateRate)) {
            result["aggregateRating"] = aggregateRate;
        }

        if (isSku) {
            result["image"] = _.get(param, 'productImageUrl');
            result["brand"] = _.get(param, 'brand');
            result["sku"] = _.get(param, 'sku');
            result["mpn"] = _.get(param, 'sku');
            result["name"] = (isSku ? title : _.get(param, 'skuTitle', title));
        }

        return result;
    }

    /**
   * Get the AggregateRating Node Structured Data
   *
   * @param {Array} ratings
   * @param {Bool} isSku - Identify if the product contains a single SKU (PDP)
   *
   * @return {Array{Object}}
   */
    _getAggregateRating(ratings, isSku = false) {
        let bestRating = 0;
        let worstRating = 5;
        let ratingCount = 0;
        let ratingValue = 0;
        let count = 0;
        const result = {};

        _.forEach(ratings, (rating) => {
            _.forEach(rating, (product) => {
                if (product.reviews === 0) {
                    return true;
                }

                if (product.averageRating > bestRating) {
                    bestRating = product.averageRating;
                }

                if (product.averageRating <= worstRating) {
                    worstRating = product.averageRating;
                }

                count += 1;
                ratingValue += product.averageRating;
                ratingCount += product.reviews;

                return true;
            });
        });

        if (ratingCount === 0) {
            return {};
        }

        result["ratingValue"] = (count === 0) ? 0 : Math.round((ratingValue / count) * 100) / 100;
        result["bestRating"] = bestRating;
        result["ratingCount"] = ratingCount;

        if (isSku) {
            result['@type'] = 'AggregateRating';
            result["worstRating"] = worstRating;
        }

        return result;
    }

    /**
   * Get the Offer Node Structured Data
   *
   * @param {Array} param
   *
   * @return {Array{Object}}
   */
    _getOffers(param) {
        const result = {
            priceCurrency: 'USD',
            availability: 'http://schema.org/InStock',
        };

        const prices = [];

        _.forEach(param, (product) => {
            const price = parseFloat(product.pricing.regularPrice);
            prices.push(price);
        });

        result['@type'] = 'AggregateOffer';
        result["lowPrice"] = Math.min(...prices);
        result["highPrice"] = Math.max(...prices);

        return result;
    }

    /**
   * Get the Offer Node for SKU Detail Structured Data
   *
   * @param {Array} param
   *
   * @return {Array{Object}}
   */
    _getSkuOffer(param) {
        const result = {
            priceCurrency: 'USD',
            availability: 'http://schema.org/InStock',
        };

        result['@type'] = 'Offer';
        result["url"] = this.siteProtocol + this.getDomain(operationKeys.GET_TURNTO_RATING)
      + param.productUri;
        result["price"] = _.get(param, 'pricing.regularPrice').toString();

        return result;
    }
}
