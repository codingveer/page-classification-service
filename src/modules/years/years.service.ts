import BaseController from '../../utils/shared/BaseController';
import vehicleHandler from "../vehicle/vehicle.service";
import operationKeys from '../../utils/shared/configs/services/operation-keys';
import { YearsQuery } from '../vehicle/vehicle.types';

export default class YearsController extends BaseController {

    /**
   * Aggregate api responses for Search.
   *
   * @param Object $request
   * @param Object $response
   * @access public
   * @return Object
   */
    async search() {
        return await this.productDiscoveryGetYears();
    }
    productDiscoveryGetYears() {
        const params = { query: { op: operationKeys.GET_YEARS, pipeDelimited: 1 } } as YearsQuery
        return vehicleHandler(params)
            .then((data) => {
                let years: number[] | string[] = data._payload.result.getYears.value ? (data._payload.result.getYears.value as string).split('|') : [];
                years = years.map(str => parseInt(str));
                return { years };
            });
    }
}
