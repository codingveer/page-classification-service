import BaseController from '../../utils/shared/BaseController';
export default class PageredirectController extends BaseController {
  
    /**
   * Create controller instance.
   */
    index(request, response) {
        return {
            pageType: 'page_redirect',
            redirectUri: this._get(response, 'page.redirect_url', ''),
            requestUri: this._get(response, 'page.request_url', ''),
            statusCode: this._get(response, 'page.status_code', "301"),
            append: this._get(response, 'page.append', ''),
        };
    }

    _get(object, path, defaultValue?) {
        const keys = path.split('.');
        let result = object;
  
        for (const key of keys) {
            if (result && typeof result === 'object' && key in result) {
                result = result[key];
            } else {
                return defaultValue;
            }
        }
  
        return result !== undefined ? result : defaultValue;
    }
}
