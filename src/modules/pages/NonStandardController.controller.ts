import {
  merge, get, _, indexOf, set,
} from 'lodash';
import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import BaseController from '../../utils/shared/BaseController';
import Seo from '../../utils/shared/configs/services/Seo';
import Vehicle from '../../utils/shared/Vehicle';
import Widgets from '../../utils/shared/StrapiWidget';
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
import Category from '../../utils/shared/Category';
import Catalog from '../../utils/shared/Catalog';
import Metas from '../../utils/shared/configs/services/metas';
import WidgetsConfig from '../../utils/shared/configs/services/widgets';
import VideosConfig from '../../utils/shared/configs/services/videos';
import { convertToUNBXDFormat, decode } from '../../utils/shared/core/helpers';
import { makes as PrunedMakes } from '../../utils/shared/configs/pruned';
import ArticleTransformer from '../../utils/shared/transformers/ArticleTransformer';
import SeoTransformer from '../../utils/shared/transformers/SeoTransformer';
import SeoFormatter from '../../utils/shared/core/library/seo/url/formatter';
import CustomerQuestions from '../../utils/shared/CustomerQuestions';
import MetasConfig from '../../utils/shared/configs/services/metas';

export default class NonStandardController extends BaseController {
  vehicles: Vehicle;
  breadCrumb: Breadcrumb;
  meta: Meta;
  content: Content;
  breadcrumbConfig: {};
  pageType: string;
  prefix: string;
  catalog: Catalog;
  widgets: Widgets;
  seoFormatter: SeoFormatter;
  category: Category;
  metasConfig: {};
  widgetsConfig: {};
 
  
  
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
        pageType: _.get(page, 'page_type'),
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
    const brand = _.get(page, 'attributes.brand.brand_name', '');
    const widgetsKey = `${this.prefix}${this.pageType}`;
    const options = { brand };
    const pageType = _.get(page, 'page_type');
    const attributes = _.get(page, 'attributes');

    return [
      widgets.getByPage(_.get(this.widgetsConfig, widgetsKey, '')),
      breadCrumb.getByPage(_.get(this.breadcrumbConfig, this.pageType, ''), options).catch(compositeErrorHandler),
      vehicles.elsYears().catch(compositeErrorHandler),
      meta.getByPage(_.get(this.metasConfig, this.pageType, ''), options, '').catch(compositeErrorHandler),
      category.get().catch(compositeErrorHandler),
      content.getArticles(uri, pageType, attributes).catch(compositeErrorHandler),
    ];
  }
}
