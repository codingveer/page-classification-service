import {
  merge, get, _, indexOf, set,filter
} from 'lodash';
import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import BaseController from '../../utils/shared/BaseController';
import Seo from '../../utils/shared/configs/services/Seo';
import Vehicle from '../../utils/shared/Vehicle';
import Widgets from '../../utils/shared/StrapiWidget';
import WidgetConfig from '../../utils/shared/configs/services/widgets';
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
import Metas from '../../utils/shared/configs/services/metas';
import VideosConfig from '../../utils/shared/configs/services/videos';
import { convertToUNBXDFormat, getUpdatedPricing, } from '../../utils/shared/core/helpers';
import { makes as PrunedMakes } from '../../utils/shared/configs/pruned';
import ArticleTransformer from '../../utils/shared/transformers/ArticleTransformer';
import SeoTransformer from '../../utils/shared/transformers/SeoTransformer';
import CustomerQuestions from '../../utils/shared/CustomerQuestions';
import Logger from '../../utils/shared/core/Logger';
export default class MakeModelController extends BaseController {
  vehicles: Vehicle;
  blogs: Blogs;
  breadCrumb: Breadcrumb;
  meta: Meta;
  products: Products;
  videos: Videos;
  headings: Headings;
  seo: Seo;
  structuredData: StructuredData;
  customerReview: CustomerReview;
  questions: CustomerQuestions;
  SeoTransformer: SeoTransformer;
  content: Content;
  articleTransformer: ArticleTransformer;
  widgets: Widgets;
  
  /** @inheritdoc */
  constructor() {
    super();
    this.vehicles = new Vehicle();
    this.widgets = new Widgets();
    this.blogs = new Blogs();
    this.breadCrumb = new Breadcrumb();
    this.meta = new Meta();
    this.products = new Products();
    this.videos = new Videos();
    this.headings = new Headings();
    this.seo = new Seo();
    this.structuredData = new StructuredData();
    this.customerReview = new CustomerReview();
    this.content = new Content();
    this.SeoTransformer = new SeoTransformer();
    this.articleTransformer = new ArticleTransformer();
    this.questions = new CustomerQuestions();
  }

  /**
   * Get models for specific makes.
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
    const make = get(page, 'attributes.make.make_name', '');
    const model = get(page, 'attributes.model.model_name', '');
    const fs = require('fs'); let rawdata = fs.readFileSync('./src/utils/shared/configs/static/top/makemodel.json');
    let topModels = JSON.parse(rawdata);
    const makeModels = _.filter(topModels, { make, model }) || [];

    const result = await Promise.all(this._aggregatedCall(domain, query, page, blog))
      .then(([
        widgets,
        years,
        relatedData,
        breadcrumbs,
        products,
        realtimePrice,
        meta,
        videos,
        headers,
        ratings,
        reviews,
        blogs,
        shopByYears,
        contents,
        questions,
        popularProducts,
      ]) => {
        const fetchedTopParts = relatedData.topParts;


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
          heroshot: this.articleTransformer._getHeroshotBanner(page.attributes, _.get(page, 'page_type'), 0, [], makeModels),
          breadcrumbs,
          header: 'Select Your Vehicle Part',
          headings: {
            summary: this.headings.topParts(get(headers, 'page', null)),
            products: this.headings.get('PRODUCTS'),
            articles: this.headings.getcompiled('ARTICLES_PARTIAL',
              { subject: `${make} ${model}` }, 'Parts'),
            topParts: 'Select Your Vehicle Part',
            videos: VideosConfig.heading,
            reviews: this.headings.get('REVIEWS'),
            shopByYears: this.headings.get('SHOP_BY_YEAR'),
          },
          meta: { ...meta, title: contents.metaTitle || meta.title || '' },
          products,
          topParts: fetchedTopParts,
          widgets,
          years,
          videos,
          ratings,
          reviews: this.customerReview.postFormatter(reviews, vehicle),
          blogs,
          shopByYears: filter(
            this.seo.transformShopByYears(shopByYears, make, model),
            item => parseInt(item.text) > 1984,
          ),
          questions,
          popularProducts,
        });
      });

    const structuredData = this.structuredData.generate({
      BreadcrumbList: result.breadcrumbs,
      Product: result.products.items,
      _ratings: result.ratings,
      _meta: result.meta,
    });

    _.unset(result, 'ratings');
    result["structuredData"] = structuredData;

    if (indexOf(PrunedMakes, make) > -1) {
      _.set(result, 'canonicalUri', '');
      result.meta.tags.push(this.meta.noIndexNoFollow());
    }
    set(result, 'attributes', get(page, 'attributes'));

    return result;
  }


  /**
   * Aggregate service calls for make model page.
   *
   * @param {String} domain
   * @param {Object} query
   * @param {Object} page
   * @param {boolean} blog
   *
   * @return {Array}
   */
  _aggregatedCall(domain, query, page, blog) {
    const attributes = get(page, 'attributes');
    const pageType = get(page, 'page_type');

    const breadCrumb = this.breadCrumb.setDomain(domain);
    const vehicles = this.vehicles.setDomain(domain);
    const widgets = this.widgets.setDomain(domain);
    const meta = this.meta.setDomain(domain);
    const structuredData = this.structuredData.setDomain(domain);
    const products = this.products.setDomain(domain);
    const seo = this.seo.setDomain(domain);
    const headings = this.headings.setDomain(domain);
    const content = this.content.setDomain(domain);

    const { videos } = this;
    const paramQuery = query;
    const pageAttributes = merge({}, attributes);

    const requestDataAttribute = {
      prm1: pageAttributes.make.make,
      prm2: pageAttributes.model.model,
      make: pageAttributes.make.make_name,
      model: pageAttributes.model.model_name,
    };
    const params = {
      make: pageAttributes.make.make_name,
      model: pageAttributes.model.model_name,
    };

    delete paramQuery.vehicle;
    paramQuery.filters = merge({ universal: false }, paramQuery.filters);
    const unbxdParams = convertToUNBXDFormat(attributes, paramQuery);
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

    const makeKey = _.get(attributes, 'make.make') || '';
    const modelKey = _.get(attributes, 'model.model') || '';
    const yearsPromise = vehicles.elsYears();

    const relatedDataParams = {
      make: encodeURIComponent(attributes.make.make_name),
      model: encodeURIComponent(attributes.model.model_name),
    };

    const relatedDataPromise = seo.getRelatedData(pageType, relatedDataParams)
      .catch(compositeErrorHandler);

    const shopByYears = this.vehicles.getElasticShopByPageType({
      make: encodeURIComponent(attributes.make.make_name),
      model: encodeURIComponent(attributes.model.model_name),
    }).then(result => result)
      .catch(compositeErrorHandler);

    const pimcoreData = _.get(page, 'contents.pimcore_data', {});
    const blogPosts = blog
      ? this.blogs.getPostViaTags(
        { make: makeKey, model: modelKey }, pageType,
      ).catch(compositeErrorHandler)
      : undefined;

    const contentParams = { uri: query.uri, pageType, attributes };
    const contentPromise = content.getArticles(query.uri, pageType, attributes)
      .catch(error => content._emptyArticle(contentParams, error));

    const customerQuestions = blog ? productSearchPromise
      .then((productList:{productIds:[]}) => {
        const { productIds } = productList;
        if (!productList || (Array.isArray(productIds) && productIds.length < 1)) {
          return null;
        }

        return questions.getAggregatedQuestions(productList, pageType);
      }) : undefined;

    const popularProducts = blog ? productSearchPromise
      .then(productList => products.getPopularProduct(productList, unbxdParams, 6, 'Part',
        pageType, query.uri)).catch(compositeErrorHandler) : undefined;

    return [
      widgets.getByPage(WidgetConfig.SEO_MAKE_MODEL),
      yearsPromise.catch(compositeErrorHandler),
      relatedDataPromise,
      breadCrumb.getByPage(BreadcrumbConfig.MAKE_MODEL, params).catch(compositeErrorHandler),
      productSearchPromise.catch(compositeErrorHandler),
      rtpiPromise.catch(compositeErrorHandler),
      meta.getByPage(
        Metas.MAKE_MODEL, requestDataAttribute, pimcoreData,
      ).catch(compositeErrorHandler),
      videos.getCommon().catch(compositeErrorHandler),
      headings.getPageHeader(pageType, params).catch(compositeErrorHandler),
      ratingPromise.catch(compositeErrorHandler),
      reviewPromise.catch(compositeErrorHandler),
      blogPosts,
      shopByYears,
      contentPromise,
      customerQuestions,
      popularProducts,
    ];
  }
}
