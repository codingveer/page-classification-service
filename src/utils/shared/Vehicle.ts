import ApiService from './ApiService';
import TIMEOUTS from './timeouts';
import VehicleTransformer, { VehicleTransformerInterface } from './VehicleTransformer';
import vehicleHandler from '../../modules/vehicle/vehicle.service';
import queryString from 'qs';
import urls from './urls';
import operationalKeys from './operationalKeys';
import { AllowedOpKeys } from '../../modules/vehicle/vehicle.types';
import { FastifyRequest } from 'fastify';
import { SearchRequest } from '../../modules/search/search.type';

export interface VehicleInterface extends ApiService {
    elsYears(request: FastifyRequest<{ Querystring: SearchRequest }>): Promise<string[]>
}

export default class Vehicle extends ApiService implements VehicleInterface {
    transformer: VehicleTransformerInterface;
    transformers: VehicleTransformer;
    /**
   * Initialize
   */
    constructor() {
        super();
        this.transformers = new VehicleTransformer();
        this.http = this._getClient(`${TIMEOUTS.CATALOG_2}`);
    }

    elsYears() {
        const fn = async (): Promise<string[]> => new Promise((resolve, reject) => {
            try {
                const request = {
                    query: {
                        op: AllowedOpKeys.getYears
                    }
                }
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                vehicleHandler(request as any)
                    .then(result => {
                        const years = (result._payload.result['getYears'].value as string).split("|")
                        return resolve(years)
                    })
                    .catch(error => reject(error));
            } catch (error) {
                reject(error);
            }
        });

        return fn();
    }

    elsPageYears() {
        const fn = () => new Promise((resolve, reject) => {
            try {
                const query = this._yearsQuery();

                this._getELS(this.elasticUrl, urls.ELS_VEHICLE, query, this._transformerWithImage(this.transformers, 'elsYears'))
                    .then(result => resolve(result))
                    .catch(error => reject(error));
            } catch (error) {
                reject(error);
            }
        });

        return fn();
    }

    getElasticShopByPageType(data) {
        return new Promise((resolve, reject) => {
            const { year, make, model } = data;
            let pageType = 'year_make_model';
            let method = 'getElasticShopByParts';
            let options: object = {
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
                this._transformerWithImage(this.transformers, method),
            )
                .then(result => resolve(result))
                .catch((error) => {
                    reject(error);
                });
        });
    }

    _yearsQuery() {
        const operation = operationalKeys.GET_YEARS;

        return queryString.stringify({
            op: operation,
            data: JSON.stringify(
                {
                    pipeDelimited: 1,
                },
            ),
        }, { encode: false });
    }

}
