import _ from 'lodash';
import queryString from 'qs';
import ApiService from './ApiService';
import TIMEOUTS from '../shared/configs/timeouts';
import { urls, cache } from './configs/services';
import operationKeys from './configs/services/operation-keys';
import CategoryTransformer from './transformers/CategoryTransformer';
import CacheInstance from './core/Cache';
import Seo from './Seo';
//import browsGroupsHandler from './productDiscovery/itemGroups/itemGroups.service';

export default class Category extends ApiService {
  /** @inheritdoc */
  transformer:any;
  cache:any;
  seo:any;
  constructor() {
    super();

    this.transformer = new CategoryTransformer();
    this.cache = CacheInstance;
    this.seo = new Seo();
    this.http = this._getClient(TIMEOUTS.CATALOG_2);
  }

  /**
   * Get categories from Elastic Cluster.
   *
   * @returns {Object<Promise>}
   */
  getElsCategory(query = '', transformType = 'elsNavCategories') {
    const key = `${query}_${transformType}`;

    return this.cache.remember(`get_${this.cache.generateKey(key)}`, cache.GET_CATEGORIES, () => this._getELS(
      `http://localhost:8005`,
      urls.ELS_PART_CATEGORIES,
      query,
      this._transformerWithImage(this.transformer, transformType),
    ));
  }

  _arrangeCategories(categories, categoryList) {
    const newDataCategory = [];
    _.forEach(categoryList, (list) => {
      _.forEach(categories, (data) => {
        const categoryData = data;
        if (categoryData.text === list) {
          newDataCategory.push(categoryData);
        }
      });
    });

    return newDataCategory;
  }

  /**
   * Get elastic related parts
   * @param {Object} query
   * @param {Object} attributes
   *
   * @returns {Object<Promise>}
   */
  getElsRelatedParts(query = '', attributes) {
    return new Promise((resolve, reject) => {
      this.getElsCategory(query, 'elsCategoryParts')
        .then((dataResult) => {
          resolve(this.transformer._transformRelatedParts(dataResult, attributes));
        }).catch((error) => {
          reject(error);
        });
    });
  }

  getUrlSource(slug) {
    return new Promise((resolve, reject) => {
      this._get(
        urls.SEO36,
        this._getUrlSourceLookupQuery(slug),
        operationKeys.SEO.URL_SOURCE_LOOKUP,
        this._transformerWithImage(this.transformer, 'transformLookUp'),
        TIMEOUTS.SEO,
      ).then((result) => {
        resolve(result);
      }).catch((error) => {
        reject(error);
      });
    });
  }

  _getUrlSourceLookupQuery(slug) {
    const operation = operationKeys.SEO.URL_SOURCE_LOOKUP;
    const data = {
      site: this.getDomain(operation),
      source: 'cms-curl',
      prettyUrl: slug,
    };

    return queryString.stringify({
      op: operation,
      data: JSON.stringify(data),
      format: 'json',
    }, { encode: true });
  }

  // getCategoryData(req, secondactName = '') {
  //   return new Promise((resolve, reject) => {
  //     browsGroupsHandler(req, secondactName)
  //       .then((categoryResponse) => {
  //         resolve(categoryResponse);
  //       }).catch((error) => {
  //         reject(error);
  //       });
  //   });
  // }
}
