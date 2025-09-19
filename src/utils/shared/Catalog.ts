import _ from 'lodash';
import SeoApiService from './SeoApiService';
import TIMEOUTS from '../shared/configs/timeouts';
import CatalogTransformer from '../shared/transformers/CatalogTransformer';
import { AxiosInstance } from 'axios';
import { urls } from '../shared/configs/services';
import operationKeys from '../shared/configs/services/operation-keys';
import queryString from 'qs';
import { FitmentResponse } from '../../modules/fitment/fitment.type';
import fitmentsHandler from '../../modules/fitment/fitment.service';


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
    getListingData(pageType) {

        const fn = () => new Promise((resolve, reject) => {

            const transform = this._transformerWithImage(this.catalogTransformer, 'getListing');

            const query = `op=${pageType}`;



            this._getELS(process.env.SECURE_URL_GATEWAY, urls.ELS_LISTING, query, transform)

                .then(result => resolve(result))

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

    getElsVehicleFitments(requestParams) {
        const fn = () => fitmentsHandler(requestParams, true).then((result: FitmentResponse) => ({
            vehicleFitments: Array.isArray(result.vehicle_fitments) ? result.vehicle_fitments : [],
            totalVehicleFitments: result.total_vehicle_fitments,
            fitNotes: result.fitNotes,
            seRequired: result.seRequired
        }))

        return fn();
    }
}
