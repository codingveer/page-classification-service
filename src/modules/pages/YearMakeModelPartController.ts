import queryString from 'qs';
import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import BaseController from '../../utils/shared/BaseController';
import Vehicle from '../../utils/shared/Vehicle';
import Widgets from '../../utils/shared/StrapiWidget';
import WidgetsConfig from '../../utils/shared/configs/services/widgets'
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
import Category from '../../utils/shared/Category';
import VideosConfig from '../../utils/shared/configs/services/videos';
import { convertToUNBXDFormat, getUpdatedPricing } from '../../utils/shared/core/helpers';
import { makes as PrunedMakes } from '../../utils/shared/configs/pruned';
import ArticleTransformer from '../../utils/shared/transformers/ArticleTransformer';
import CustomerQuestions from '../../utils/shared/CustomerQuestions';
import Logger from '../../utils/shared/core/Logger';
import topModels from '../../utils/shared/configs/static/top/makemodel.json';
import _ from 'lodash'
export default class YearMakeModelPartController extends BaseController {
    widgets: Widgets;
    vehicles: Vehicle;
    blogs: Blogs;
    breadCrumb: Breadcrumb;
    meta: Meta;
    category: Category;
    products: Products;
    videos: Videos;
    headings: Headings;
    structuredData: StructuredData;
    customerReview: CustomerReview;
    content: Content;
    minYear: number;
    featuredBrandsEnabled: boolean;
    articleTransformer: ArticleTransformer;
    questions: CustomerQuestions;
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
        this.structuredData = new StructuredData();
        this.customerReview = new CustomerReview();
        this.content = new Content();
        this.minYear = 1990;
        this.featuredBrandsEnabled = true;
        this.articleTransformer = new ArticleTransformer();
        this.questions = new CustomerQuestions();
    }

    /**
   * Perform the Get YearMakeModelPart request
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
        const makeModels = topModels.filter(topmodel => topmodel.make === make && topmodel.model === model) || [];

        const result = await Promise.all(this._aggregatedCall(
            domain,
            query,
            page,
            blog,
        ))
            .then(([
                widgets,
                years,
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
                featuredBrands,
                contents,
                questions,
            ]) => {
                let featuredBrandsList: Array<object> = [];
                if (Array.isArray(featuredBrands)) {
                    featuredBrandsList = featuredBrands;
                } else if ((typeof products === 'object') && ('items' in products) && products['items']) {
                    featuredBrandsList.push(products['items'][0]);
                }
                if (products && products['items'] && realtimePrice) {
                    products['items'].forEach((product, idx) => {
                        const id = this._get(product, 'id');
                        const pricing = this._get(product, 'pricing');
                        const newPricing = this._get(realtimePrice, id, {});
                        const updatedPricing = getUpdatedPricing(pricing, newPricing);

                        products.items[idx].pricing = updatedPricing;
                    });

                    _.each(featuredBrands, (featuredProduct, idx) => {
                        const id = this._get(featuredProduct, 'id');
                        const pricing = this._get(featuredProduct, 'pricing');
                        const newPricing = this._get(realtimePrice, id, {});
                        const updatedPricing = getUpdatedPricing(pricing, newPricing);

                        featuredBrands[idx].pricing = updatedPricing;
                    });

                    const updatedLowestPrice = this.products.getLowestPrice(this._get(products, 'items'));
                    products['lowestPrice'] = updatedLowestPrice;
                }


                return Promise.resolve({
                    articles: this._get(contents, 'articles', {}),
                    heroshot: this.articleTransformer._getHeroshotBanner(page.attributes, this._get(page, 'page_type'), 0, products, makeModels),
                    summary: this._get(contents, 'summary', {}),
                    breadcrumbs,
                    header: this._get(headers, 'page', null),
                    meta: { ...meta, title: contents['metaTitle'] || meta['title'] || '' },
                    products,
                    relatedParts,
                    widgets,
                    years,
                    videos,
                    headings: {
                        summary: this.headings.products(page.attributes),
                        products: this.headings.get('PRODUCTS'),
                        articles: this.headings.get('ARTICLES'),
                        videos: VideosConfig.heading,
                        reviews: this.headings.get('REVIEWS_YMMP'),
                    },
                    ratings,
                    reviews: this.customerReview.postFormatter(reviews, vehicle),
                    blogs,
                    featuredBrands: featuredBrandsList,
                    questions,
                });
            });

        const structuredData = this.structuredData.generate({
            BreadcrumbList: result.breadcrumbs,
            Product: result.products['items'],
            _ratings: result.ratings,
            _meta: result.meta,
        });

        const metaTitle = this._get(result, 'meta.title', '');

        if (metaTitle !== '') {
            const lowestPrice = this._get(result, 'products.lowestPrice', 0);
            result.meta.title = this.meta.transformTitle(metaTitle, page, lowestPrice);
        }
        result['attributes'] = this._get(page, 'attributes');

        delete result['ratings'];
        result["structuredData"] = structuredData;

        const minYear = page.attributes.year.year < this.minYear;
        const minProduct = this._get(result, 'products.resultCount', 0) < 3;

        if (minYear || minProduct || result.products.allUniversal || !(PrunedMakes.includes(make))) {
            result['canonicalUri'] = '';
            result.meta.tags.push(this.meta.noIndexNoFollow());
        }

        return result;
    }

    /**
   * Aggregate service calls for year make model part page.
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
        const pageAttributes = { ...{}, ...attributes };
        const widgets = this.widgets.setDomain(domain);
        const breadCrumb = this.breadCrumb.setDomain(domain);
        const structuredData = this.structuredData.setDomain(domain);
        const meta = this.meta.setDomain(domain);
        const category = this.category.setDomain(domain);
        const products = this.products.setDomain(domain);
        const headings = this.headings.setDomain(domain);
        const content = this.content.setDomain(domain);
        const questions = this.questions.setDomain(domain);

        const paramQuery = query;
        const { videos } = this;

        const requestDataAttribute = {
            prm1: pageAttributes.part.part,
            prm2: pageAttributes.make.make,
            prm3: pageAttributes.model.model,
            prm4: pageAttributes.year.year,
            part: pageAttributes.part.part_name,
            make: pageAttributes.make.make_name,
            model: pageAttributes.model.model_name,
            year: pageAttributes.year.year,
        };

        const params = {
            make: pageAttributes.make.make_name,
            model: pageAttributes.model.model_name,
            part: pageAttributes.part.part_name,
            year: pageAttributes.year.year,
        };

        paramQuery.filters = { universal: false, ...paramQuery.filters };
        const unbxdParams = convertToUNBXDFormat(attributes, paramQuery);
        unbxdParams.seo = true;
        const productSearchPromise = products.elsSearch(unbxdParams);
        let pids = [];

        const featuredBrandsPromise = productSearchPromise
            .then((productList: { productIds: [] }) => {
                pids = this._get(productList, 'productIds', []);

                if (!('productIds' in productList) || !this.featuredBrandsEnabled) {
                    return null;
                }
                const limit = 5;

                return products.getFeaturedProducts(productList, unbxdParams, limit);
            });

        const rtpiPromise = featuredBrandsPromise
            .then((featuredProducts: unknown) => {
                (featuredProducts as Products[]).map((product) => {
                    const pid = this._get(product, 'id');
                    pids = pids.concat(pid);
                });

                return products.getUpdatedPrices(Array.from(new Set(pids)), domain);
            })
            .catch((error) => {
                Logger.error(error);

                return {};
            });

        const ratingPromise = productSearchPromise
            .then((productList: { productIds: [] }) => {
                if (!('productIds' in productList)) {
                    return null;
                }

                const productIds = [...productList.productIds];

                return structuredData.getRatings(productIds);
            });

        const reviewPromise = productSearchPromise
            .then((productList: { productIds: [] }) => {
                const { productIds } = productList;

                if (!productList
                    || (Array.isArray(productIds) && productIds.length < 1)
                    || params.year < this.minYear) {
                    return null;
                }

                return this.customerReview.getReviews(productList, pageType, query.uri, 1, false);
            });

        const makeKey = this._get(pageAttributes, 'make.make') || '';
        const modelKey = this._get(pageAttributes, 'model.model') || '';
        const partKey = this._get(pageAttributes, 'part.part') || '';
        const yearKey = this._get(pageAttributes, 'year.year') || '';

        const yearPromise = vehicles.elsPageYears();
        const pimcoreData = this._get(page, 'contents.pimcore_data', {});
        const blogPosts = blog
            ? this.blogs.getPostViaTags({
                make: makeKey,
                model: modelKey,
                part: partKey,
                year: yearKey,
            }, pageType, 6).catch(compositeErrorHandler)
            : undefined;

        const contentParams = { uri: query.uri, pageType, attributes };
        const contentPromise = content.getArticles(query.uri, pageType, attributes)
            .catch(error => content._emptyArticle(contentParams, error));
        const relatedPartsPromise = blog
            ? productSearchPromise.then((productList: { productIds: [], items?}) => {
                const { items } = productList;
                if (!productList || (Array.isArray(items) && items.length < 1)) {
                    return null;
                }
                const topLevel = this._get(items, '[0].topLevelCategory', '');
                const secondLevel = this._get(items, '[0].category', '');
                const ymmEls = {
                    year: params.year,
                    make: params.make,
                    model: params.model,
                };

                const levelParam = { topLevel, secondLevel };
                const elsPartcategoriesParam = queryString.stringify(
                    { vehicle: ymmEls, ...levelParam }, { encodeValuesOnly: true },
                );

                const relatedParts = category.getElsRelatedParts(elsPartcategoriesParam, params);

                return relatedParts;
            }).catch(compositeErrorHandler)
            : undefined;

        const customerQuestions = blog ? productSearchPromise
            .then((productList: { productIds: [] }) => {
                const { productIds } = productList;
                if (!productList || (Array.isArray(productIds) && productIds.length < 1)) {
                    return null;
                }

                return questions.getAggregatedQuestions(productList, pageType);
            }) : undefined;

        return [
            widgets.getByPage(WidgetsConfig.SEO_YMMP),
            yearPromise.catch(compositeErrorHandler),
            breadCrumb.getByPage(
                BreadcrumbConfig.YEAR_MAKE_MODEL_PART, params,
            ).catch(compositeErrorHandler),
            productSearchPromise.catch(compositeErrorHandler),
            rtpiPromise.catch(compositeErrorHandler),
            relatedPartsPromise,
            meta.getByPage(
                Metas.YEAR_MAKE_MODEL_PART, requestDataAttribute, pimcoreData,
            ).catch(compositeErrorHandler),
            videos.getCommon().catch(compositeErrorHandler),
            headings.getPageHeader(pageType, params).catch(compositeErrorHandler),
            ratingPromise.catch(compositeErrorHandler),
            reviewPromise.catch(compositeErrorHandler),
            blogPosts,
            featuredBrandsPromise.catch(compositeErrorHandler),
            contentPromise,
            customerQuestions,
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
