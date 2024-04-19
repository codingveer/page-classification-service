import {
  merge, get, _, indexOf, set,
} from 'lodash';
import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import BaseController from '../../utils/shared/BaseController';
import Vehicle from '../../utils/shared/Vehicle';
import StrapiWidget from '../../utils/shared/StrapiWidget';
import Breadcrumb from '../../utils/shared/Breadcrumb';
import Meta from '../../utils/shared/Meta';
import METAS from '../../utils/shared/configs/services/metas';
import WIDGETS from '../../utils/shared/configs/services/widgets';
import BREADCRUMBS from '../../utils/shared/configs/services/breadcrumbs';
export default class PagenotfoundController extends BaseController {
  vehicles: Vehicle;
  widgets: StrapiWidget;
  breadcrumbs: Breadcrumb;
  metas: Meta;
  /**
   * Create controller instance.
   */
  constructor() {
    super();

    const self = this;
    self.vehicles = new Vehicle();
    self.widgets = new StrapiWidget();
    self.breadcrumbs = new Breadcrumb();
    self.metas = new Meta();
  }

  index(request, response) {
    const self = this;

    return self._getResponse(request, response);
  }


  /**
   * _tasks
   *
   * @param {String} domain
   *
   * @return {Array}
   */
  _tasks(domain) {
    const self = this;
    const metas = self.metas.setDomain(domain);
    const breadcrumbs = self.breadcrumbs.setDomain(domain);
    const vehicles = self.vehicles.setDomain(domain);
    const widgets = self.widgets.setDomain(domain);

    return [
      metas.getByPage(METAS.PAGE_NOT_FOUND).catch(compositeErrorHandler),
      breadcrumbs.getByPage(BREADCRUMBS.PAGE_NOT_FOUND).catch(compositeErrorHandler),
      widgets.getByPage(WIDGETS.PAGE_NOT_FOUND),
      vehicles.elsYears().catch(compositeErrorHandler),
    ];
  }


  /**
   *
   * @param {Object} request
   *
   * @return {Array}
   */
  async _getResponse(request,response?) {
    const self = this;
    const domain = self.getDomain(request);
    const result = await Promise.all(self._tasks(domain))
      .then(([
        meta,
        breadcrumbs,
        widgets,
        years,
      ]) => Promise.resolve({
        meta,
        breadcrumbs,
        widgets,
        years,
        pageType: 'page_notfound',
      }));

    return result;
  }
}
