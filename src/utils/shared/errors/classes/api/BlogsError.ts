import { CustomError } from './CustomError';
import { config } from '../../../configs/services/blog';

export default class BlogsError extends CustomError {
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
        this.serviceCall = config.url;
    }
}
