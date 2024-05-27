import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import BaseController from '../../utils/shared/BaseController';
import Vehicle from '../../utils/shared/Vehicle';
import Widgets from '../../utils/shared/StrapiWidget';
import Breadcrumb from '../../utils/shared/Breadcrumb';
import Meta from '../../utils/shared/Meta';
import Content from '../../utils/shared/Content';
import BreadcrumbConfig from '../../utils/shared/configs/services/breadcrumbs';
import Category from '../../utils/shared/Category';
import Catalog from '../../utils/shared/Catalog';
import WidgetsConfig from '../../utils/shared/configs/services/widgets';
import SeoFormatter from '../../utils/shared/core/library/seo/url/formatter';
import MetasConfig from '../../utils/shared/configs/services/metas';

export default class NonStandardController extends BaseController {
    vehicles: Vehicle;
    breadCrumb: Breadcrumb;
    meta: Meta;
    content: Content;
    breadcrumbConfig: object;
    pageType: string;
    prefix: string;
    catalog: Catalog;
    widgets: Widgets;
    seoFormatter: SeoFormatter;
    category: Category;
    metasConfig: object;
    widgetsConfig: object;
 
  
  
    /** @inheritdoc */
    constructor() {
        super();
        this.vehicles = new Vehicle();
        this.catalog = new Catalog();
        this.widgets = new Widgets();
        this.breadCrumb = new Breadcrumb();
        this.seoFormatter = new SeoFormatter();
        this.meta = new Meta();
        this.category = new Category();
        this.content = new Content();
        this.breadcrumbConfig = BreadcrumbConfig || {};
        this.metasConfig = MetasConfig || {};
        this.widgetsConfig = WidgetsConfig || {};
        this.pageType = 'BRAND';
        this.prefix = 'SEO_';
    }

    /**
   * Get brand.
   *
   * @param {Object} request
   * @param {String} domain
   * @param {String} page
   *
   * @returns {Object<Promise>}
   */
    async index(request, domain, page) {
        const { uri } = request.query;
        const result = await Promise.all(
            this._aggregatedCall(domain, uri, page),
        )
            .then(([
                widgetsResponse,
                breadCrumbsResponse,
                yearsReponse,
                metasResponse,
                contents,
            ]) => Promise.resolve({
                articles: contents.articles,
                breadcrumbs: breadCrumbsResponse,
                meta: { ...metasResponse, title: contents.metaTitle || metasResponse.title || '' },
                pageType: this._get(page, 'page_type'),
                widgets: widgetsResponse,
                years: yearsReponse,
            }));


        return result;
    }

    /**
   * Aggregate service calls for Brand page.
   *
   * @param {String} domain
   * @param {String} uri
   * @param {Object} page
   *
   * @return {Array}
   */
    _aggregatedCall(domain, uri, page) {
        const breadCrumb = this.breadCrumb.setDomain(domain);
        const meta = this.meta.setDomain(domain);
        const widgets = this.widgets.setDomain(domain);
        const vehicles = this.vehicles.setDomain(domain);
        const category:any = this.category.setDomain(domain);
        const content = this.content.setDomain(domain);
        const brand = this._get(page, 'attributes.brand.brand_name', '');
        const widgetsKey = `${this.prefix}${this.pageType}`;
        const options = { brand };
        const pageType = this._get(page, 'page_type');
        const attributes = this._get(page, 'attributes');

        return [
            widgets.getByPage(this._get(this.widgetsConfig, widgetsKey, '')),
            breadCrumb.getByPage(this._get(this.breadcrumbConfig, this.pageType, ''), options).catch(compositeErrorHandler),
            vehicles.elsPageYears().catch(compositeErrorHandler),
            meta.getByPage(this._get(this.metasConfig, this.pageType, ''), options).catch(compositeErrorHandler),
            category.get().catch(compositeErrorHandler),
            content.getArticles(uri, pageType, attributes).catch(compositeErrorHandler),
        ];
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
