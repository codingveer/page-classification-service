import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import Logger from '../../utils/shared/core/Logger';
import queryString from 'qs';
import Category from '../../utils/shared/Category';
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
import Metas from '../../utils/shared/configs/services/metas';
import VideosConfig from '../../utils/shared/configs/services/videos';
import { convertToUNBXDFormat, getUpdatedPricing } from '../../utils/shared/core/helpers';
import { makes as PrunedMakes } from '../../utils/shared/configs/pruned';
import ArticleTransformer from '../../utils/shared/transformers/ArticleTransformer';
import SeoTransformer from '../../utils/shared/transformers/SeoTransformer';
import CustomerQuestions from '../../utils/shared/CustomerQuestions';
import topModels from '../../utils/shared/configs/static/top/makemodel.json';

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
    content: Content;
    SeoTransformer: SeoTransformer;
    articleTransformer: ArticleTransformer;
    questions: CustomerQuestions;
    widgets: Widgets;
    category: Category;
  
  
    /** @inheritdoc */
    constructor() {
        super();
        this.widgets = new Widgets();
        this.vehicles = new Vehicle();
        this.blogs = new Blogs();
        this.breadCrumb = new Breadcrumb();
        this.meta = new Meta();
        this.category = new Category();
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
        const vehicle = this._get(query, 'vehicle', []);
        const blog = this._get(query, 'blog', '1') === '1';
        const make = this._get(page, 'attributes.make.make_name', '');
        const model = this._get(page, 'attributes.model.model_name', '');
        const makeModels = topModels.filter(model => model.make === make) || [];
        const result = await Promise.all(this._aggregatedCall(
            domain,
            query,
            page,
            blog,
        ))
            .then(([
                widgets,
                years,
                relatedData,
                breadcrumbs,
                products,
                realtimePrice,
                relatedParts,
                meta,
                videos,
                headers,
                ratings,
                reviews,
                blogs,
                contents,
                questions,
                popularProducts,
            ]) => {
                const fetchedShopByYears = relatedData.shopByYears;


                if (products && products.items && realtimePrice) {
                    products.items.forEach( (product, idx) => {
                        const id = this._get(product, 'id');
                        const pricing = this._get(product, 'pricing');
                        const newPricing = this._get(realtimePrice, id, {});
                        const updatedPricing = getUpdatedPricing(pricing, newPricing);

                        products.items[idx].pricing = updatedPricing;
                    });

                    const updatedLowestPrice = this.products.getLowestPrice(this._get(products, 'items'), 'pricing.regularPrice');
                    products['lowestPrice']= updatedLowestPrice;
                }

                return Promise.resolve({
                    articles: this._get(contents, 'articles', {}),
                    summary: this._get(contents, 'summary', {}),
                    heroshot: this.articleTransformer._getHeroshotBanner(page.attributes, this._get(page, 'page_type'), 0, products, makeModels),
                    breadcrumbs,
                    header: this._get(headers, 'page', null),
                    headings: {
                        summary: this.headings.products(page.attributes),
                        products: this.headings.get('PRODUCTS'),
                        articles: this.headings.get('ARTICLES'),
                        shopByYears: this.headings.get('SHOP_BY_YEAR'),
                        videos: VideosConfig.heading,
                        reviews: this.headings.get('REVIEWS'),
                    },
                    meta: { ...meta, title: contents.metaTitle || meta.title || '' },
                    products,
                    relatedParts,
                    shopByYears: this.seo.transformShopByYears(fetchedShopByYears, make, model),
                    widgets,
                    years,
                    videos,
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

        const metaTitle = this._get(result, 'meta.title', '');

        if (metaTitle !== '') {
            const lowestPrice = this._get(result, 'products.lowestPrice', 0);
            result.meta.title = this.meta.transformTitle(metaTitle, page, lowestPrice);
        }

        delete result.ratings;
        result["structuredData"] = structuredData;

        result['attributes']= this._get(page, 'attributes');

        // remove canonical and add meta robot if products are less than 3
        if (this._get(result, 'products.resultCount', 0) < 3 || result.products.allUniversal) {
            result.shopByYears.length = 0;
            result['canonicalUri']= '';
            result.meta.tags.push(this.meta.noIndexNoFollow());
        }

        if (!(PrunedMakes.includes(make))) {
            result['canonicalUri']= '';
            result.meta.tags.push(this.meta.noIndexNoFollow());
        }

        return result;
    }

    /**
   * Aggregate service calls for Make model part page.
   *
   * @param {String} domain
   * @param {Object} query
   * @param {Object} page
   * @param {boolean} blog
   *
   * @return {Array}
   */
    _aggregatedCall(domain, query, page, blog) {
        const attributes = this._get(page, 'attributes');
        const pageType = this._get(page, 'page_type');

        const vehicles = this.vehicles.setDomain(domain);
        const pageAttributes = { ...{}, ...JSON.parse(JSON.stringify(attributes)) };
        const widgets = this.widgets.setDomain(domain);
        const breadCrumb = this.breadCrumb.setDomain(domain);
        const meta = this.meta.setDomain(domain);
        const structuredData = this.structuredData.setDomain(domain);
        const category = this.category.setDomain(domain);
        const products = this.products.setDomain(domain);
        const headings = this.headings.setDomain(domain);
        const seo = this.seo.setDomain(domain);
        const content = this.content.setDomain(domain);
        const questions = this.questions.setDomain(domain);

        const { blogs } = this;
        const { videos } = this;
        const paramQuery = query;

        const requestDataAttribute = {
            prm1: pageAttributes.part.part,
            prm2: pageAttributes.make.make,
            prm3: pageAttributes.model.model,
            part: pageAttributes.part.part_name,
            make: pageAttributes.make.make_name,
            model: pageAttributes.model.model_name,
        };

        const encodedMake = encodeURIComponent(pageAttributes.make.make_name);
        const encodedModel = encodeURIComponent(pageAttributes.model.model_name);
        const encodedPart = encodeURIComponent(pageAttributes.part.part_name);
        pageAttributes.make.make_name = encodedMake;
        pageAttributes.model.model_name = encodedModel;
        pageAttributes.part.part_name = encodedPart;

        const params = {
            make: pageAttributes.make.make_name,
            model: pageAttributes.model.model_name,
            part: pageAttributes.part.part_name,
        };

        delete paramQuery.vehicle;
        paramQuery.filters = { universal: false, ...paramQuery.filters };
        const unbxdParams = convertToUNBXDFormat(attributes, paramQuery);
        unbxdParams.seo = true;
        const productSearchPromise = products.elsSearch(unbxdParams);

        const rtpiPromise = productSearchPromise
            .then((productList:{productIds:[]}) => products.getUpdatedPrices(productList.productIds, domain))
            .catch((error) => {
                Logger.error(error);

                return {};
            });

        const ratingPromise = productSearchPromise
            .then((productList:{productIds:[]}) => {
                if (!( 'productIds' in productList)) {
                    return null;
                }

                const productIds = [...productList.productIds];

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


        const makeKey = this._get(pageAttributes, 'make.make') || '';
        const modelKey = this._get(pageAttributes, 'model.model') || '';
        const partKey = this._get(pageAttributes, 'part.part') || '';
        const yearPromise = vehicles.elsPageYears();

        const relatedDataParams = {
            make: encodeURIComponent(attributes.make.make_name),
            model: encodeURIComponent(attributes.model.model_name),
            part: encodeURIComponent(attributes.part.part_name),
        };
        const relatedDataPromise = seo.getRelatedData(pageType, relatedDataParams)
            .catch(compositeErrorHandler);
        const pimcoreData = this._get(page, 'contents.pimcore_data', {});
        const blogPosts = blog
            ? blogs.getPostViaTags(
                { make: makeKey, model: modelKey, part: partKey }, pageType,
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
                const topLevel = this._get(items, '[0].topLevelCategory', '');
                const secondLevel = this._get(items, '[0].category', '');

                const levelParam = { topLevel, secondLevel };
                const elsPartcategoriesParam = queryString.stringify(
                    { vehicle: {}, ...levelParam }, { encodeValuesOnly: true },
                );

                const relatedParts = category.getElsRelatedParts(elsPartcategoriesParam, params);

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
                pageType,query.uri)).catch(compositeErrorHandler) : undefined;


        return [
            widgets.getByPage('seo_mmp'),
            yearPromise.catch(compositeErrorHandler),
            relatedDataPromise,
            breadCrumb.getByPage(BreadcrumbConfig.MAKE_MODEL_PART, params).catch(compositeErrorHandler),
            productSearchPromise.catch(compositeErrorHandler),
            rtpiPromise.catch(compositeErrorHandler),
            relatedPartsPromise,
            meta.getByPage(
                Metas.MAKE_MODEL_PART, requestDataAttribute, pimcoreData,
            ).catch(compositeErrorHandler),
            videos.getCommon().catch(compositeErrorHandler),
            headings.getPageHeader(pageType, params).catch(compositeErrorHandler),
            ratingPromise.catch(compositeErrorHandler),
            reviewPromise.catch(compositeErrorHandler),
            blogPosts,
            contentPromise,
            customerQuestions,
            popularProducts,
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
    };
}
