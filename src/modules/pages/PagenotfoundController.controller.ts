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

        this.vehicles = new Vehicle();
        this.widgets = new StrapiWidget();
        this.breadcrumbs = new Breadcrumb();
        this.metas = new Meta();
    }

    index(request) {
        return this._getResponse(request);
    }


    /**
   * _tasks
   *
   * @param {String} domain
   *
   * @return {Array}
   */
    _tasks(domain) {
        const metas = this.metas.setDomain(domain);
        const breadcrumbs = this.breadcrumbs.setDomain(domain);
        const vehicles = this.vehicles.setDomain(domain);
        const widgets = this.widgets.setDomain(domain);

        return [
            metas.getByPage(METAS.PAGE_NOT_FOUND).catch(compositeErrorHandler),
            breadcrumbs.getByPage(BREADCRUMBS.PAGE_NOT_FOUND).catch(compositeErrorHandler),
            widgets.getByPage(WIDGETS.PAGE_NOT_FOUND),
            vehicles.elsPageYears().catch(compositeErrorHandler),
        ];
    }


    /**
   *
   * @param {Object} request
   *
   * @return {Array}
   */
    async _getResponse(request) {
        const domain = this.getDomain(request);
        const result = await Promise.all(this._tasks(domain))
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
