import queryString from 'qs';
import Promise from 'bluebird';
import ApiService from '../../ApiService';
import { urls } from '../../configs/services';
import operationKeys from '../../configs/services/operation-keys';
import VehicleTransformer from '../../transformers/VehicleTransformer';
import { seoEncode } from '../../core/helpers';
import TIMEOUTS from '../../configs/timeouts';

export default class Vehicle extends ApiService {

    transformer: VehicleTransformer;
    /**
   * Initialize
   */
    constructor() {
        super();
        this.transformer = new VehicleTransformer();
        this.http = this._getClient(TIMEOUTS.CATALOG_2);
    }

    /**
   * Get years from elastic.
   *
   * @returns {Object<Promise>}
   */
    elsYears() {
        const fn = () => new Promise((resolve, reject) => {
            try {
                const query = this._yearsQuery();

                this._getELS(this.elasticUrl, urls.ELS_VEHICLE, query, this._transformerWithImage(this.transformer, 'elsYears'))
                    .then(result => resolve(result))
                    .catch(error => reject(error));
            } catch (error) {
                reject(error);
            }
        });
        return fn()

    }

    /**
   * Uri query for years request.
   */
    _yearsQuery() {
        const operation = operationKeys.GET_YEARS;

        return queryString.stringify({
            op: operation,
            data: JSON.stringify(
                {
                    pipeDelimited: 1,
                },
            ),
        }, { encode: false });
    }

    getElasticShopByPageType(data) {
        return new Promise((resolve, reject) => {
            const { year, make, model } = data;
            let pageType = 'year_make_model';
            let method = 'getElasticShopByParts';
            let options:object = {
                year,
                make,
                model,
                pagetype: pageType,
            };
            if (!year && make && model) {
                pageType = 'make_model';
                method = 'getElasticShopByMakeModel';
                options = {
                    make,
                    model,
                    pagetype: pageType,
                };
            }
            const query = queryString.stringify(options, { encode: false });
            this._getELS(
                this.elasticUrl,
                urls.ELS_SEO_REFINEMENTS,
                query,
                this._transformerWithImage(this.transformer, method),
            )
                .then(result => resolve(result))
                .catch((error) => {
                    reject(error);
                });
        });
    }

    getElasticSubmodels(data) {
        return new Promise((resolve, reject) => {
            const method = 'getElasticSubmodels';

            const query = queryString.stringify(data, { encodeValuesOnly: true });

            this._getELS(this.elasticUrl, urls.ELS_VEHICLE,
                query, this._transformerWithImage(this.transformer, method))
                .then(result => resolve(result))
                .catch(error => reject(error));
        });
    }

    getVehicleSpecifications(data, vehicleSpecificationsHeader) {
        return new Promise((resolve) => {
            const { year, make, model } = data;
            const BASE_URL = process.env.VEHICLE_SPECS_URL;
            const url = `${BASE_URL}/${year}-${seoEncode(make)}-${seoEncode(model)}.json`;
            this.http.get(url).then((vsData) => {
                resolve(this.transformer._transformVehicleSpecs(vsData, vehicleSpecificationsHeader));
            }).catch(() => {
                resolve(null);
            });
        });
    }
}
