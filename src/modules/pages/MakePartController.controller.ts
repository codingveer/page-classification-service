import {
  merge, get, _, indexOf, set,
} from 'lodash';
import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import BaseController from '../../utils/shared/BaseController';
import Seo from '../../utils/shared/configs/services/Seo';
import Vehicles from '../../utils/shared/Vehicle';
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
import Category from '../../utils/shared/Category';
import Logger from '../../utils/shared/core/Logger';
import queryString from 'qs';
import Breadcrumbs from '../../utils/shared/configs/services/breadcrumbs';
import Metas from '../../utils/shared/configs/services/metas';
import Widgets from '../../utils/shared/configs/services/widgets';
import VideosConfig from '../../utils/shared/configs/services/videos';
import Catalog from '../../utils/shared/Catalog';
import { convertToUNBXDFormat, getUpdatedPricing,encode } from '../../utils/shared/core/helpers';
import { makes as PrunedMakes } from '../../utils/shared/configs/pruned';
import ArticleTransformer from '../../utils/shared/transformers/ArticleTransformer';
import SeoTransformer from '../../utils/shared/transformers/SeoTransformer';
import CustomerQuestions from '../../utils/shared/CustomerQuestions';

export default class MakePartController extends BaseController {
  widgets: StrapiWidget;
  meta: Meta;
  blogs: Blogs;
  breadcrumb: Breadcrumb;
  products: Products;
  videos: Videos;
  headings: Headings;
  seo: Seo;
  structuredData: StructuredData;
  customerReview: CustomerReview;
  content: Content;
  articleTransformer: ArticleTransformer;
  questions: CustomerQuestions;
  seoTransformer: SeoTransformer;
  vehicles: Vehicles;
  catalog: Catalog;
  category: Category;
  
  /**
   * Create controller instance.
   */
  constructor() {
    super();
    this.vehicles = new Vehicles();
    this.widgets = new StrapiWidget();
    this.meta = new Meta();
    this.blogs = new Blogs();
    this.breadcrumb = new Breadcrumb();
    this.catalog = new Catalog();
    this.category = new Category();
    this.products = new Products();
    this.videos = new Videos();
    this.headings = new Headings();
    this.seo = new Seo();
    this.structuredData = new StructuredData();
    this.customerReview = new CustomerReview();
    this.content = new Content();
    this.articleTransformer = new ArticleTransformer();
    this.questions = new CustomerQuestions();
    this.seoTransformer = new SeoTransformer();
  }

  /**
   * Get data for make part.
   *
   * @param {Object} request
   * @param {String} domain
   * @param {Object} page
   *
   * @returns {Object<Promise>}
   */
  async index(request, domain, page) {
    const { query } = request;
    const vehicle = _.get(query, 'vehicle', []);
    const blog = _.get(query, 'blog', '1') === '1';
    const make = _.get(page, 'attributes.make.make_name', '');
    const part = _.get(page, 'attributes.part.part_name', '');
    const fs = require('fs'); let rawdata = fs.readFileSync('./src/utils/shared/configs/static/top/makemodel.json');
    let topModels = JSON.parse(rawdata);
    const makeModels = _.filter(topModels, { make }) || [];
    const featuredModels = _.filter(topModels, { make }) || [];
    let featuredModelsData = this.seoTransformer._getFeaturedModels('make', featuredModels, part);
    featuredModelsData = _.orderBy(featuredModelsData, [models => models.title.toLowerCase()], ['asc']);

    const result = await Promise.all(this._aggregatedCall(
      domain,
      query,
      page,
      blog,
    ))
      .then(([
        meta,
        widgets,
        years,
        breadcrumbs,
        products,
        realtimePrice,
        relatedData,
        relatedParts,
        videos,
        headers,
        ratings,
        reviews,
        blogs,
        contents,
        questions,
        popularProducts,
      ]) => {
        const fetchedShopByModels = relatedData.shopByModels;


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
          featuredModels: featuredModelsData,
          heroshot: this.articleTransformer._getHeroshotBanner(page.attributes, _.get(page, 'page_type'), 0, products, makeModels),
          breadcrumbs,
          header: _.get(headers, 'page', null),
          headings: {
            summary: this.headings.products(page.attributes),
            products: this.headings.get('PRODUCTS'),
            articles: this.headings.getcompiled('ARTICLES_PARTIAL',
              { subject: `${make} ${part}` }),
            shopByModels: this.headings.get('SHOP_BY_MODELS'),
            videos: VideosConfig.heading,
            reviews: this.headings.get('REVIEWS'),
          },
          meta: { ...meta, title: contents.metaTitle || meta.title || '' },
          products,
          relatedParts,
          shopByModels: this.seo.transformShopByModels(fetchedShopByModels, featuredModelsData),
          videos,
          widgets,
          years,
          ratings,
          reviews: this.customerReview.postFormatter(reviews, vehicle),
          blogs,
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

    const metaTitle = _.get(result, 'meta.title', '');

    if (metaTitle !== '') {
      const lowestPrice = _.get(result, 'products.lowestPrice', 0);
      result.meta.title = this.meta.transformTitle(metaTitle, page, lowestPrice);
    }

    _.unset(result, 'ratings');
    result["structuredData"] = structuredData;

    set(result, 'attributes', get(page, 'attributes'));

    // remove canonical and add meta robot if all products are universal
    if (result.products.allUniversal || indexOf(PrunedMakes, make) > -1) {
      _.set(result, 'canonicalUri', '');
      result.meta.tags.push(this.meta.noIndexNoFollow());
    }

    return result;
  }

  /**
   * Aggregate service calls for seo make part page.
   *
   * @param {String} domain
   * @param {Object} query
   * @param {Object} page
   * @param {boolean} blog
   *
   * @return {Array}
   */
  _aggregatedCall(domain, query, page, blog) {
    const attributes = _.get(page, 'attributes');
    const pageType = _.get(page, 'page_type');

    const vehicles = this.vehicles.setDomain(domain);
    const widgets = this.widgets.setDomain(domain);
    const meta = this.meta.setDomain(domain);
    const breadcrumb = this.breadcrumb.setDomain(domain);
    const category = this.category.setDomain(domain);
    const products = this.products.setDomain(domain);
    const structuredData = this.structuredData.setDomain(domain);
    const seo = this.seo.setDomain(domain);
    const headings = this.headings.setDomain(domain);
    const content = this.content.setDomain(domain);
    const questions = this.questions.setDomain(domain);

    const { videos } = this;
    const paramQuery = query;
    const pageAttr = _.merge({}, attributes);

    const headingParams = {
      part: pageAttr.part.part_name || '',
      make: pageAttr.make.make_name || '',
    };
    const requestAttr = {
      ...headingParams,
      prm1: pageAttr.part.part || '',
      prm2: pageAttr.make.make || '',
    };

    const encodedAttr = pageAttr;
    encodedAttr.part.part_name = encodeURIComponent(encodedAttr.part.part_name);
    encodedAttr.make.make_name = encodeURIComponent(encodedAttr.make.make_name);

    paramQuery.filters = _.merge({ universal: false }, paramQuery.filters);
    const unbxdParams = convertToUNBXDFormat(attributes, paramQuery);
    unbxdParams.seo = true;
    _.unset(unbxdParams, 'vehicle');
    _.set(unbxdParams, 'vehicle.make', encode(attributes.make.make_name));
    const productSearchPromise = products.elsSearch(unbxdParams);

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
    const partKey = _.get(attributes, 'part.part') || '';
    const yearPromise = vehicles.elsYears();

    const relatedDataParams = {
      make: encodeURIComponent(attributes.make.make_name),
      part: encodeURIComponent(attributes.part.part_name),
    };
    const relatedDataPromise = seo.getRelatedData(pageType, relatedDataParams)
      .catch(compositeErrorHandler);
    const pimcoreData = _.get(page, 'contents.pimcore_data', {});
    const blogPosts = blog
      ? this.blogs.getPostViaTags(
        { make: makeKey, part: partKey }, pageType,
      ).catch(compositeErrorHandler)
      : undefined;

    const contentParams = { uri: query.uri, pageType, attributes };
    const contentPromise = content.getArticles(query.uri, pageType, attributes)
      .catch(error => content._emptyArticle(contentParams, error));
    const relatedPartsPromise = blog
      ? productSearchPromise.then((productList:{productIds:[],items?}) => {
        const { items } = productList;
        if (!productList || (Array.isArray(items) && items.length < 1)) {
          return null;
        }
        const topLevel = _.get(items, '[0].topLevelCategory', '');
        const secondLevel = _.get(items, '[0].category', '');

        const levelParam = { topLevel, secondLevel };
        const elsPartcategoriesParam = queryString.stringify(
          { vehicle: {}, ...levelParam }, { encodeValuesOnly: true },
        );

        const relatedParts = category.getElsRelatedParts(elsPartcategoriesParam, headingParams);

        return relatedParts;
      }).catch(compositeErrorHandler)
      : undefined;

    const customerQuestions = blog ? productSearchPromise
      .then((productList:{productIds:[]}) => {
        const { productIds } = productList;
        if (!productList || (Array.isArray(productIds) && productIds.length < 1)) {
          return null;
        }

        return questions.getAggregatedQuestions(productList, pageType);
      }) : undefined;

    const popularProducts = blog ? productSearchPromise
      .then(productList => products.getPopularProduct(productList, unbxdParams, 6, 'Brand',
        pageType, query.uri)).catch(compositeErrorHandler) : undefined;


    return [
      meta.getByPage(
        Metas.MAKE_PART, requestAttr, pimcoreData,
      ).catch(compositeErrorHandler),
      widgets.getByPage(Widgets.SEO_MAKE_PART),
      yearPromise.catch(compositeErrorHandler),
      breadcrumb.getByPage(Breadcrumbs.MAKE_PART, requestAttr).catch(compositeErrorHandler),
      productSearchPromise.catch(compositeErrorHandler),
      rtpiPromise.catch(compositeErrorHandler),
      relatedDataPromise,
      relatedPartsPromise,
      videos.getCommon().catch(compositeErrorHandler),
      headings.getPageHeader(pageType, headingParams).catch(compositeErrorHandler),
      ratingPromise.catch(compositeErrorHandler),
      reviewPromise.catch(compositeErrorHandler),
      blogPosts,
      contentPromise,
      customerQuestions,
      popularProducts,
    ];
  }
}
