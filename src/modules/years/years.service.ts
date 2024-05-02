import BaseController from '../../utils/shared/BaseController';
import Vehicle from '../../utils/shared/Vehicle';
import vehicleHandler from "../vehicle/vehicle.service";
import operationKeys from '../../utils/shared/configs/services/operation-keys';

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
    async productDiscoveryGetYears() {
        const query:any={ query: { op: operationKeys.GET_YEARS, pipeDelimited: 1 } }
        return await vehicleHandler(query)
            .then((data:any) => {
                let years = data._payload.result.getYears.value ? data._payload.result.getYears.value.split('|') : [];
                years = years.map(str => parseInt(str));
                return { years };
            });
    }
}
