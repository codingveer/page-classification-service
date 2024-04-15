import {
  _, merge, get, set,
} from 'lodash';
import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import { convertToUNBXDFormat, getUpdatedPricing } from '../../utils/shared/core/helpers';
import BaseController from '../../utils/shared/BaseController';
import Seo from '../../utils/shared/configs/services/Seo';
import Blogs from '../../utils/shared/Blog';
import Breadcrumb from '../../utils/shared/Breadcrumb';
import Meta from '../../utils/shared/Meta';
import Vehicle from '../../utils/shared/Vehicle';
import Widgets from '../../utils/shared/StrapiWidget';
import SeoFormatter from '../../utils/shared/core/library/seo/url/formatter';
import Products from '../../utils/shared/Products';
import Videos from '../../utils/shared/Videos';
import Headings from '../../utils/shared/Headings';
import StructuredData from '../../utils/shared/StructuredData';
import CustomerReview from '../../utils/shared/CustomerReview';
import Content from '../../utils/shared/Content';
import VideosConfig from '../../utils/shared/configs/services/videos';
import BreadcrumbConfig from '../../utils/shared/configs/services/breadcrumbs';
import MetasConfig from '../../utils/shared/configs/services/metas';
import WidgetsConfig from '../../utils/shared/configs/services/widgets';
import VLPTransformer from '../../utils/shared/transformers/VLPTransformer';
import Logger from '../../utils/shared/core/Logger';
import ArticleTransformer from '../../utils/shared/transformers/ArticleTransformer';
import CustomerQuestions from '../../utils/shared/CustomerQuestions';

export default class BrandPartController extends BaseController {
  seo: Seo;
  vehicles: Vehicle;
  meta: Meta;
  widgets: Widgets;
  blogs: Blogs;
  breadcrumbs: Breadcrumb;
  seoFormatter: SeoFormatter;
  products: Products;
  headings: Headings;
  videos: Videos;
  breadcrumbConfig: {};
  metasConfig: {};
  widgetsConfig: {};
  pageType: string;
  prefix: string;
  structuredData: StructuredData;
  vlpTransformer: VLPTransformer;
  customerReview: CustomerReview;
  content: Content;
  articleTransformer: ArticleTransformer;
  questions: CustomerQuestions;
  static index(request: any, domain: any, pages: any): any {
    throw new Error('Method not implemented.');
  }
  /** @inheritdoc */
  constructor() {
    super();
    this.vehicles = new Vehicle();
    this.seo = new Seo();
    this.meta = new Meta();
    this.widgets = new Widgets();
    this.blogs = new Blogs();
    this.breadcrumbs = new Breadcrumb();
    this.seoFormatter = new SeoFormatter();
    this.products = new Products();
    this.videos = new Videos();
    this.headings = new Headings();
    this.breadcrumbConfig = BreadcrumbConfig || {};
    this.metasConfig = MetasConfig || {};
    this.widgetsConfig = WidgetsConfig || {};
    this.pageType = 'BRAND_PART';
    this.prefix = 'SEO_';
    this.structuredData = new StructuredData();
    this.vlpTransformer = new VLPTransformer();
    this.customerReview = new CustomerReview();
    this.content = new Content();
    this.articleTransformer = new ArticleTransformer();
    this.questions = new CustomerQuestions();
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
    const { query } = request;
    const vehicle = _.get(query, 'vehicle', []);
    const blog = _.get(query, 'blog', '1') === '1';

    const result = await Promise.all(this._aggregatedCall(domain, query, page, blog))
      .then(([
        widgets,
        breadcrumbs,
        relatedData,
        products,
        realtimePrice,
        yearsReponse,
        meta,
        videos,
        headers,
        ratings,
        reviews,
        blogs,
        contents,
        questions,
      ]) => {
        const fetchedShopByBrands = relatedData.shopByBrands;


        if (products && products.items && realtimePrice) {
          _.each(products.items, (product, idx) => {
            const id = _.get(product, 'id');
            const pricing = _.get(product, 'pricing');
            const newPricing = _.get(realtimePrice, id, {});
            const updatedPricing = getUpdatedPricing(pricing, newPricing);

            _.set(products, `items[${idx}].pricing`, updatedPricing);
          });

          const updatedLowestPrice = this.products.getLowestPrice(_.get(products, 'items'), 'pricing.regularPrice');
          _.set(products, 'lowestPrice', updatedLowestPrice);
        }

        return Promise.resolve({
          articles: _.get(contents, 'articles', {}),
          summary: _.get(contents, 'summary', {}),
          breadcrumbs,
          heroshot: this.articleTransformer._getHeroshotBanner(page.attributes, _.get(page, 'page_type'), 0, products),
          header: _.get(headers, 'page', null),
          headings: {
            summary: this.headings.products(page.attributes),
            products: this.headings.get('PRODUCTS'),
            articles: this.headings.get('ARTICLES'),
            shopByBrands: this.headings.get('RELATED_BRANDS'),
            videos: VideosConfig.heading,
            reviews: this.headings.get('REVIEWS'),
          },
          meta: { ...meta, title: contents.metaTitle || meta.title || '' },
          pageType: page.page_type,
          products,
          shopByBrands: fetchedShopByBrands,
          videos,
          widgets,
          years: yearsReponse,
          ratings,
          reviews: this.customerReview.postFormatter(reviews, vehicle),
          blogs,
          questions,
        });
      });

    if ('error' in result.products && result.products.error.status === 404) {
      result["redirectUri"] = this.vlpTransformer.convertToVLPFormat(query.vehicle);
    }

    set(result, 'attributes', get(page, 'attributes'));

    const structuredData = this.structuredData.generate({
      BreadcrumbList: result.breadcrumbs,
      Product: result.products.items,
      _ratings: result.ratings,
      _meta: result.meta,
    });

    const metaTitle = _.get(result, 'meta.title', '');

    if (metaTitle !== '') {
      const lowestPrice = _.get(result, 'products.lowestPrice', 0);
      result.meta.title = this.meta.transformTitle(metaTitle, page, lowestPrice);
    }

    _.unset(result, 'ratings');
    result["structuredData"] = structuredData;

    return result;
  }

  /**
   * Aggregate service calls for Brand Part page.
   *
   * @param {String} domain
   * @param {Object} query
   * @param {Object} page
   * @param {boolean} blog
   *
   * @return {Array}
   */
  _aggregatedCall(domain, query, page, blog) {
    const self = this;
    const attributes = _.get(page, 'attributes');
    const pageType = _.get(page, 'page_type');

    const breadCrumb = this.breadcrumbs.setDomain(domain);
    const meta = this.meta.setDomain(domain);
    const widgets = this.widgets.setDomain(domain);
    const vehicles = this.vehicles.setDomain(domain);
    const products = this.products.setDomain(domain);
    const headings = this.headings.setDomain(domain);
    const structuredData = this.structuredData.setDomain(domain);
    const seo = this.seo.setDomain(domain);
    const content = this.content.setDomain(domain);

    const { videos } = this;
    const widgetsKey = `${this.prefix}${this.pageType}`;

    const part = _.get(attributes, 'part.part_name') || '';
    const brand = _.get(attributes, 'brand.brand_name') || '';
    const params = { brand, part };

    const unbxdParams = convertToUNBXDFormat(attributes, query);
    unbxdParams.seo = true;
    const productSearchPromise = products.elsSearch(unbxdParams);
    const questions = this.questions.setDomain(domain);

    const rtpiPromise = productSearchPromise
      .then((productList:{productIds:[]}) => products._getUpdatedPrices(productList.productIds, domain))
      .catch((error) => {
        Logger.error(error);

        return {};
      });

    const ratingPromise = productSearchPromise
      .then((productList:{productIds:[]}) => {
        if (!_.has(productList, 'productIds')) {
          return null;
        }

        const productIds = merge([], productList.productIds);

        return structuredData.getRatings(productIds);
      });


    const reviewPromise = productSearchPromise
      .then((productList:{productIds:[]}) => {
        const { productIds } = productList;

        if (!productList || (Array.isArray(productIds) && productIds.length < 1)) {
          return null;
        }

        return this.customerReview.getReviews(productList, pageType, query.uri, 1, false);
      });

    const brandKey = _.get(attributes, 'brand.brand') || '';
    const partKey = _.get(attributes, 'part.part') || '';
    const yearPromise = vehicles.elsYears();

    const relatedDataParams = {
      brand: encodeURIComponent(attributes.brand.brand_name),
      part: encodeURIComponent(attributes.part.part_name),
    };
    const relatedDataPromise = this.seo.getRelatedData(pageType, relatedDataParams)
      .catch(compositeErrorHandler);
    const pimcoreData = _.get(page, 'contents.pimcore_data', {});
    const blogPosts = blog
      ? this.blogs.getPostViaTags(
        { brand: brandKey, part: partKey }, pageType,
      ).catch(compositeErrorHandler)
      : undefined;

    const contentParams = { uri: query.uri, pageType, attributes };
    const contentPromise = content.getArticles(query.uri, pageType, attributes)
      .catch(error => content._emptyArticle(contentParams, error))
      .catch(compositeErrorHandler);

    const customerQuestions = blog ? productSearchPromise
      .then((productList:{productIds:[]}) => {
        const { productIds } = productList;
        if (!productList || (Array.isArray(productIds) && productIds.length < 1)) {
          return null;
        }

        return questions.getAggregatedQuestions(productList, pageType);
      }) : undefined;

    return [
      widgets.getByPage(_.get(self.widgetsConfig, widgetsKey, '')),
      breadCrumb.getByPage(_.get(self.breadcrumbConfig, this.pageType, ''), params).catch(compositeErrorHandler),
      relatedDataPromise,
      productSearchPromise.catch(compositeErrorHandler),
      rtpiPromise.catch(compositeErrorHandler),
      yearPromise,
      meta.getByPage(_.get(self.metasConfig, this.pageType, ''), params, pimcoreData).catch(compositeErrorHandler),
      videos.getCommon().catch(compositeErrorHandler),
      headings.getPageHeader(pageType, params).catch(compositeErrorHandler),
      ratingPromise.catch(compositeErrorHandler),
      reviewPromise.catch(compositeErrorHandler),
      blogPosts,
      contentPromise,
      customerQuestions,
    ];
  }
}
