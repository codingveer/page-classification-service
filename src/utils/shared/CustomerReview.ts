import {
  replace, get, shuffle, size,
} from 'lodash';
import { stringify } from 'qs';
import ApiService from './ApiService';
import { turnto as reviewCaching } from './core/Cache';
import config from './configs/cache';
import timeouts from './configs/timeouts';
import { urls, turnto, cache } from './configs/services';
import CustomerReviewTransformer from './transformers/CustomerReviewTransformer';

export default class CustomerReview extends ApiService {
  transformer: CustomerReviewTransformer;
  cache:any;
  /** @inheritdoc */
  constructor() {
    super();
    this.cache = reviewCaching;
    this.http = this._getClient(timeouts.TURNTO);
    this.transformer = new CustomerReviewTransformer();

    if (get(config, 'driver') !== 'null') {
      this.cache.setClient('reviews');
      this.cache.setPrefix(get(config, 'clients.reviews.prefix'));
    }
  }

  /**
     * Get reviews for given product IDs
     *
     * @param {Array<String>} productIds
     * @param {String} pageType
     *
     * @returns {Object<Promise>}
     */
  getReviews(productList, pageType, uri, isUnique:number|boolean = false, shuffled = false) {
    const { productIds } = productList;

    if (!turnto.KILLSWITCH[pageType.toUpperCase()] || size(productIds) === 0) {
      return Promise.resolve([]);
    }

    let uniqueIds:any = Array.from(new Set(productIds));
    const key = `turnto_${pageType}_${replace(uri, /\//g, '-')}`;

    const fn = () => new Promise((resolve, reject) => {
      if (isUnique) {
        uniqueIds = uniqueIds.splice(0, turnto.SKU_LIMIT).join(',');
      } else {
        uniqueIds = shuffle(uniqueIds).splice(0, turnto.SKU_LIMIT).join(',');
      }

      const opt = { headers: { Authorization: `Bearer ${turnto.KEY}` } };
      const params = stringify({
        sku: uniqueIds,
        ugcType: 'review',
        minRating: turnto.MIN_RATING,
        limit: turnto.DISPLAY_LIMIT[pageType.toUpperCase()],
        mostRecent: true,
      }, { encode: false });

      this.http.get(`${turnto.URL}${urls.REVIEWS}?${params}`, opt)
        .then((result) => {
          const data = get(result, 'data.results', []);
          resolve(this.transformer.transformData(data, pageType, productList, shuffled));
        })
        .catch(error => reject(error));
    });

    return this.cache.remember(key, cache.TURNTO, fn);
  }

  /**
   * Get SKU Specific Reviews
   *
   * @param {string|number}   pid       Product ID
   * @param {string}          pageType  Page Type
   * @param {string}          uri       URL
   *
   * @returns {Object<Promise>}
   *
   */
  getSkuReviews(pid, uri, productList) {
    const key = `turnto_reviews_${pid}_${replace(uri, /\//g, '-')}`;

    const fn = () => new Promise((resolve, reject) => {
      const opt = { headers: { Authorization: `Bearer ${turnto.KEY}` } };
      const params = stringify({
        sku: pid,
        related: false,
        publishedOnly: true,
        limit: turnto.RETURN_LIMIT,
        sort: 'dateCreated:desc',
      }, { encode: false });

      this.http.get(`${turnto.URL}${urls.CUSTOMER_REVIEWS}?${params}`, opt)
        .then((result) => {
          const data = get(result, 'data.reviews', []);
          resolve(this.transformer.transformData(data, 'sku', productList));
        })
        .catch(error => reject(error));
    });

    return this.cache.remember(key, cache.TURNTO, fn);
  }

  /**
   *  Post Transformer formmating
   *
   * @param {Object}          collection
   * @param {Object}          vehicle
   *
   * @returns {Object}
   *
   */
  postFormatter(collection = [], vehicle = []) {
    return this.transformer.transformVehicleTitle(collection, vehicle);
  }
}
