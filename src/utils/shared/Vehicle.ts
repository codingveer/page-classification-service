import ApiService from './ApiService';
import TIMEOUTS from './timeouts';
import VehicleTransformer, { VehicleTransformerInterface } from './VehicleTransformer';
import vehicleHandler from '../../modules/vehicle/vehicle.service';
import { AllowedOpKeys, VehicleResponseData, YearsQuery } from '../../modules/vehicle/vehicle.types';

export interface VehicleInterface extends ApiService {
    elsYears(): Promise<string[]>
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

    elsYears() {
        const fn = (): Promise<string[]> => new Promise((resolve, reject) => {
            try {
                const request = {
                    query: {
                        op: AllowedOpKeys.getYears
                    }
                }
                vehicleHandler(request as YearsQuery)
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
