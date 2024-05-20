import { _ } from 'lodash';
import SeoApiService from './SeoApiService';
import TIMEOUTS from '../shared/configs/timeouts';
import CatalogTransformer from '../shared/transformers/CatalogTransformer';
import { AxiosInstance } from 'axios';

export default class Catalog extends SeoApiService {

    catalogTransformer: CatalogTransformer;
    declare http: AxiosInstance;


    /** @inheritdoc */
    constructor() {
        super();

        this.catalogTransformer = new CatalogTransformer();
        this.http = this._getClient(String(TIMEOUTS.CATALOG_2));
    }

    /**
   * get listing data for listing pages, elastic call
   *
   * @param {Object} attributes
   * @param {Object} options
   * @param {Object} transformer
   *
   * @returns {Promise<Object>}
   */
    getListingData(pageType, req) {
        const fn = () => new Promise((resolve, reject) => {

            this._getSEOResponse(req, pageType)
                .then(result => {
                    return resolve(result)
                })
                .catch(error => reject(error));
        });

        return fn();
    }

    /**
   * createFilter
   *
   * @param {Object} attributes
   *
   * @returns {Object} filter
   */
    createFilter(options) {
        const filter = {};

        _.each(options, (value, key) => {
            if (value !== '') {
                filter[key] = ['=', encodeURIComponent(value)];
            }
        });

        return filter;
    }

    /**
   * Used to sort array objects by 'text'
   *
   * @param {String} a
   * @param {String} b
   *
   * @returns {Number}
   */
    sortListing(a, b) {
        const textA = a.text.toUpperCase();
        const textB = b.text.toUpperCase();

        if (textA > textB) {
            return 1;
        }

        if (textA < textB) {
            return -1;
        }

        return 0;
    }
}
