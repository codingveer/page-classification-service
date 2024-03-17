// import Authentication from '../../../services/Authentication';
import BaseController from '../../utils/shared/BaseController';
import ShippingOptions from './shippingOptions.helper';

export default class ShippingOptionsController extends BaseController {
    shippingOptions: any;
    authentication: any;
    /**
   * Create controller instance.
   */
    constructor() {
        super();
        this.shippingOptions = new ShippingOptions();
    // this.authentication = new Authentication();
    }

    /**
   * Function to get default option set.
   *
   * @param {Object} request
   * @param {Object} response
   *
   * @return {Object} response
   */
    async getEstimatedDeliveryDates(request, response) {
        const { authentication } = this;
        const parameters = {
            ...response.locals,
        };
        // const orderId = await authentication.getOrderId(parameters);
        // this.shippingOptions.setOrderId(orderId);
        const result = await this.shippingOptions.getEstimatedDeliveryDates(request.query);

        return response.withData(result);
    }

    //   async getEstimatedDeliveryDatesInBatch(request, response) {
    //     const { authentication } = this;
    //     const parameters = {
    //       ...response.locals,
    //     };
    //     const orderId = await authentication.getOrderId(parameters);
    //     this.shippingOptions.setOrderId(orderId);
    //     const result = await this.shippingOptions.getEstimatedDeliveryDatesInBatch(request.body);

//     return response.withData(result);
//   }
}
