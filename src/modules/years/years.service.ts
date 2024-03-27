import BaseController from '../../utils/shared/BaseController';
import Vehicle from '../../utils/shared/Vehicle';
import vehicleHandler from "../vehicle/vehicle.service";
import operationKeys from '../../utils/shared/configs/services/operation-keys';

export default class yearsController extends BaseController {
    /**
   * Create controller instance.
   */
    vehicles: any;
    constructor() {

        super();
        this.vehicles = new Vehicle();


    }

    /**
   * Aggregate api responses for Search.
   *
   * @param Object $request
   * @param Object $response
   * @access public
   * @return Object
   */
    async search(request, response) {
        // const domain = this.getDomain(request);
        const years = await this.productDiscoveryGetYears();
        return response.withData(years);
    }
    productDiscoveryGetYears() {
        return vehicleHandler({ query: { op: operationKeys.GET_YEARS, pipeDelimited: 1 } })
            .then((data) => {
                let years = data._payload.result.getYears.value ? data._payload.result.getYears.value.split('|') : [];
                years = years.map(str => parseInt(str));
                return { years };
            });
    }
}
