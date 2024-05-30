import ApiService from './ApiService';
import TIMEOUTS from './timeouts';
import VehicleTransformer, { VehicleTransformerInterface } from './VehicleTransformer';
import vehicleHandler from '../../modules/vehicle/vehicle.service';
import { AllowedOpKeys } from '../../modules/vehicle/vehicle.types';
import { FastifyRequest } from 'fastify';
import { SearchRequest } from '../../modules/search/search.type';

export interface VehicleInterface extends ApiService {
    elsYears(request: FastifyRequest<{ Querystring: SearchRequest }>): Promise<string[]>
}

export default class Vehicle extends ApiService implements VehicleInterface {
    transformer: VehicleTransformerInterface;
    /**
   * Initialize
   */
    constructor() {
        super();
        this.transformer = new VehicleTransformer();
        this.http = this._getClient(`${TIMEOUTS.CATALOG_2}`);
    }

    elsYears(request: FastifyRequest<{ Querystring: SearchRequest }>) {
        const fn = (): Promise<string[]> => new Promise((resolve, reject) => {
            try {
                request.query.op = AllowedOpKeys.getYears
                vehicleHandler(request)
                    .then(result => {
                        const years = (result._payload.result.getYears.value as string).split("|")
                        return resolve(years)
                    })
                    .catch(error => reject(error));
            } catch (error) {
                reject(error);
            }
        });

        return fn();
    }
}
