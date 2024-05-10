import _ from 'lodash';
import SeoTransformer from './SeoTransformer';

export default class CatalogTransformer extends SeoTransformer {
    /**
   * Transform Refinements api response.
   *
   * @param {Object} data
   *
   * @returns {Array}
   */
    refinements(data) {
        return _.get(data, 'value.getRefinements.value', {});
    }

    /**
   * Transform getProducts api response.
   *
   * @param {Object} data
   * @param {String} domain
   *
   * @returns {Array}
   */
    getProducts(collection, domain) {
        return _.isObject(collection) ? this._transformProducts(collection, domain) : {};
    }

    /**
   * Transform getCategories api response.
   *
   * @param {Object} data
   *
   * @returns {Array}
   */
    getCategories(collection) {
        return _.isArray(collection) ? collection : [];
    }

    /**
   * Transform getCategories api response.
   *
   * @param {Object} data
   *
   * @returns {Array}
   */
    getElsVehicleFitments(data) {
        return _.get(data, 'data.data', {});
    }

    /** Transform getCatalogs api response.
   *
   * @param{Object}data
   *
   * @returns{Array}
   */
    getListing(result) {
        const data = _.get(result, 'data.data.listing', []);

        return data;
    }
}
