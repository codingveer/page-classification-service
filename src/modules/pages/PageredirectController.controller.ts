import {
  merge, get, _, indexOf, set,
} from 'lodash';
import BaseController from '../../utils/shared/BaseController';

export default class PageredirectController extends BaseController {
  static index(request: any, reply: any): any {
    throw new Error('Method not implemented.');
  }
  /**
   * Create controller instance.
   */
  index(request, response) {
    return {
      pageType: 'page_redirect',
      redirectUri: _.get(response, 'page.redirect_url', ''),
      requestUri: _.get(response, 'page.request_url', ''),
      statusCode: _.get(response, 'page.status_code', 301),
      append: _.get(response, 'page.append', ''),
    };
  }
}
