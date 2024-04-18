import {
  merge, get, _, indexOf, set,
} from 'lodash';
import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import BaseController from '../../utils/shared/BaseController';
import Seo from '../../utils/shared/configs/services/Seo';
import Vehicle from '../../utils/shared/Vehicle';
import StrapiWidget from '../../utils/shared/StrapiWidget';
import Blogs from '../../utils/shared/Blog';
import Breadcrumb from '../../utils/shared/Breadcrumb';
import Meta from '../../utils/shared/Meta';
import Videos from '../../utils/shared/Videos';
import Headings from '../../utils/shared/Headings';
import StructuredData from '../../utils/shared/StructuredData';
import Products from '../../utils/shared/Products';
import CustomerReview from '../../utils/shared/CustomerReview';
import Content from '../../utils/shared/Content';
import BreadcrumbConfig from '../../utils/shared/configs/services/breadcrumbs';
import METAS from '../../utils/shared/configs/services/metas';
import WIDGETS from '../../utils/shared/configs/services/widgets';
import BREADCRUMBS from '../../utils/shared/configs/services/breadcrumbs';
import VideosConfig from '../../utils/shared/configs/services/videos';
import { convertToUNBXDFormat, decode } from '../../utils/shared/core/helpers';
import { makes as PrunedMakes } from '../../utils/shared/configs/pruned';
import ArticleTransformer from '../../utils/shared/transformers/ArticleTransformer';
import SeoTransformer from '../../utils/shared/transformers/SeoTransformer'
import CustomerQuestions from '../../utils/shared/CustomerQuestions';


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
