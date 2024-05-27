import { CustomError } from './CustomError';
import serviceRoute from '../configs/services/urls';

export class CustomerQuestionsError extends CustomError {
    serviceCall: string;
    /**
   * Overrides default Error constructor to
   * add our custom "code" and http "status" property.
   *
   * @param {Integer} code
   * @param {String} message
   * @param {Object} body
   * @param {Object} internal
   */
    constructor(code, message, body, internal) {
        super(code, message, body, internal);
        this.name = this.constructor.name;
        this.serviceCall = serviceRoute.CUSTOMER_QUESTIONS;
    }
}
