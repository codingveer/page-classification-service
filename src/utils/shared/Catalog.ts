import { _ } from 'lodash';
import queryString from 'qs';
import SeoApiService from './SeoApiService';
import TIMEOUTS from '../shared/configs/timeouts';
import { urls, cache } from '../shared/configs/services';
import operationKeys from '../shared/configs/services/operation-keys';
import CatalogTransformer from '../shared/transformers/CatalogTransformer';
import CacheInstance from '../shared/core/Cache';

export default class Catalog extends SeoApiService {

    catalogTransformer: CatalogTransformer;
    declare http: any;
    cache: any;


    /** @inheritdoc */
    constructor() {
        super();

        this.catalogTransformer = new CatalogTransformer();
        // @ts-ignore
        this.http = this._getClient(TIMEOUTS.CATALOG_2);
        this.cache = CacheInstance;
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
    getListingData(pageType) {
        const fn = () => new Promise((resolve, reject) => {
            const transform = this._transformerWithImage(this.catalogTransformer, 'getListing');
            const query = `op=${pageType}`;

            this._getELS("http://localhost:8005", urls.ELS_LISTING, query, transform)
                .then(result => resolve(result))
                .catch(error => reject(error));
        });

        return this.cache.remember(`els_all_${pageType}`, cache.GET_TOP_40_PARTS, fn);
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

    /**
   * Get vehicle fitments of sku elastic call
   *
   * @param {Object} requestParams
   *
   * @returns {Promise<Object>}
   */
    getElsVehicleFitments(requestParams) {
        const operation = `op=${operationKeys.ELS_GET_VEHICLE_FITMENTS}`;

        const queryParams = queryString.stringify({
            sku: encodeURIComponent(requestParams.sku || ''),
            brand: encodeURIComponent(requestParams.brand || ''),
            offset: encodeURIComponent(requestParams.offset || 0),
            size: encodeURIComponent(requestParams.size || 5),
        }, { encode: false });
        const { year = '', make = '', model = '' } = requestParams;
        const hasVehicleInfo = Boolean(year && make && model);
        let vehicleInfo = '';

        if (hasVehicleInfo) {
            vehicleInfo = queryString.stringify({
                year: encodeURIComponent(year || ''),
                make: encodeURIComponent(make || ''),
                model: encodeURIComponent(model || ''),
            }, { encode: false });
        }

        const query = `${operation}&${queryParams}${vehicleInfo ? `&${vehicleInfo}` : ''}`;

        const fn = () => this._getELS(this.elasticUrl, urls.ELS_VEHICLE_FITMENTS, query, this._transformerWithImage(this.catalogTransformer, 'getElsVehicleFitments'))
            .then(result => ({
                vehicleFitments: _.get(result, 'vehicle_fitments', null),
                totalVehicleFitments: _.get(result, 'total_vehicle_fitments', null),
            }));

        const cacheKey = `get_els_fitment_${this.cache.generateKey(JSON.stringify(requestParams))}`;

        return this.cache.remember(cacheKey, cache.GET_CATEGORIES, fn);
    }
}
