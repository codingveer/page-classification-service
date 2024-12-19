import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import { convertToUNBXDFormat, getUpdatedPricing } from '../../utils/shared/core/helpers';
import BaseController from '../../utils/shared/BaseController';
import Seo from '../../utils/shared/configs/services/Seo';
import Blogs from '../../utils/shared/Blog';
import Breadcrumb from '../../utils/shared/Breadcrumb';
import Meta from '../../utils/shared/Meta';
import Vehicle from '../../utils/shared/Vehicle';
import Category from '../../utils/shared/Category';
import Products from '../../utils/shared/Products';
import Videos from '../../utils/shared/Videos';
import Headings from '../../utils/shared/Headings';
import StructuredData from '../../utils/shared/StructuredData';
import CustomerReview from '../../utils/shared/CustomerReview';
import Content from '../../utils/shared/Content';
import VideosConfig from '../../utils/shared/configs/services/videos';
import VLPTransformer from '../../utils/shared/transformers/VLPTransformer';
import Logger from '../../utils/shared/core/Logger';
import ArticleTransformer from '../../utils/shared/transformers/ArticleTransformer';
import CustomerQuestions from '../../utils/shared/CustomerQuestions';
import Metas from '../../utils/shared/configs/services/metas';
import queryString from 'qs';
import Breadcrumbs from '../../utils/shared/configs/services/breadcrumbs';
import { formatSeoRefinementsResp } from '../seo/seo.service';
export default class PartController extends BaseController {
    vehicles: Vehicle;
    blogs: Blogs;
    breadcrumbs: Breadcrumb;
    meta: Meta;
    category: Category;
    videos: Videos;
    products: Products;
    headings: Headings;
    structuredData: StructuredData;
    seo: Seo;
    vlpTransformer: VLPTransformer;
    customerReview: CustomerReview;
    content: Content;
    articleTransformer: ArticleTransformer;
    questions: CustomerQuestions;
    /** @inheritdoc */
    constructor() {
        super();
        this.vehicles = new Vehicle();
        this.blogs = new Blogs();
        this.breadcrumbs = new Breadcrumb();
        this.meta = new Meta();
        this.category = new Category();
        this.products = new Products();
        this.videos = new Videos();
        this.headings = new Headings();
        this.seo = new Seo();
        this.structuredData = new StructuredData();
        this.vlpTransformer = new VLPTransformer();
        this.customerReview = new CustomerReview();
        this.content = new Content();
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
        const vehicle = this._getData(query, 'vehicle', []);
        const blog = this._getData(query, 'blog', '1') === '1';

        const result = await Promise.all(this._aggregatedCall(
            request,
            domain,
            query,
            page,
            blog,
        ))
            .then(([
                products,
                realtimePrice,
                relatedData,
                relatedParts,
                meta,
                breadcrumbs,
                videos,
                headers,
                ratings,
                reviews,
                blogs,
                contents,
                questions,
                popularProducts,
            ]) => {



                const fetchedShopByMakes = relatedData.shopByMakes;
                const fetchedShopByBrands = relatedData.shopByBrands;


                if (products && products.items && realtimePrice) {
                    products.items.forEach((product, idx) => {
                        const id = this._getData(product, 'id');
                        const pricing = this._getData(product, 'pricing');
                        const newPricing = this._getData(realtimePrice, id, {});
                        const updatedPricing = getUpdatedPricing(pricing, newPricing);

                        products.items[idx].pricing = updatedPricing;
                    });

                    const updatedLowestPrice = this.products.getLowestPrice(this._getData(products, 'items'));
                    products['lowestPrice'] = updatedLowestPrice;
                }

                return Promise.resolve({
                    summary: this._getData(contents, 'summary', {}),
                    heroshot: this.articleTransformer._getHeroshotBanner(page.attributes, this._getData(page, 'page_type'), 0, products),
                    articles: this.articleTransformer.transform(
                        this._getData(contents, 'articles', {}),
                        page.attributes,
                        products, this._getData(page, 'page_type'),
                        this._getData(query, 'currentpage', 1),
                    ),
                    breadcrumbs,
                    header: this._getData(headers, 'page', null),
                    headings: {
                        summary: this.headings.products(page.attributes),
                        products: this.headings.get('PRODUCTS'),
                        articles: this.headings.getcompiled('ARTICLES_PARTIAL',
                            { subject: this._getData(page, 'attributes.part.part_name', '') }),
                        shopByBrands: this.headings.get('SHOP_BY_BRANDS'),
                        videos: VideosConfig.heading,
                        reviews: this.headings.get('REVIEWS'),
                        shopByMakes: this.headings.get('SHOP_BY_MAKES'),
                    },
                    meta: { ...meta, title: contents.metaTitle || meta.title || '' },
                    products,
                    relatedParts,
                    shopByBrands: fetchedShopByBrands,
                    shopByMakes: fetchedShopByMakes,
                    videos,
                    ratings,
                    reviews: this.customerReview.postFormatter(reviews, vehicle),
                    blogs,
                    questions,
                    popularProducts,
                });
            });


        if ('error' in result.products && result.products.error.status === 404) {
            result["redirectUri"] = this.vlpTransformer.convertToVLPFormat(query.vehicle);
        }

        const structuredData = this.structuredData.generate({
            BreadcrumbList: result.breadcrumbs,
            Product: result.products.items,
            _ratings: result.ratings,
            _meta: result.meta,
        });

        const metaTitle = this._getData(result, 'meta.title', '');

        if (metaTitle !== '') {
            const lowestPrice = this._getData(result, 'products.lowestPrice', 0);
            result.meta.title = this.meta.transformTitle(metaTitle, page, lowestPrice);
        }
        result['attributes'] = this._getData(page, 'attributes');

        delete result.ratings;
        result["structuredData"] = structuredData;

        return result;
    }

    /**
   * Aggregate service calls for Part page.
   *
   * @param {String} domain
   * @param {Object} query
   * @param {Object} page
   * @param {boolean} blog
   *
   * @return {Array}
   */
    _aggregatedCall(request, domain, query, page, blog) {
        const attributes = this._getData(page, 'attributes');
        const pageType = this._getData(page, 'page_type');

        const breadcrumbs = this.breadcrumbs.setDomain(domain);
        const meta = this.meta.setDomain(domain);
        const category = this.category.setDomain(domain);
        const headings = this.headings.setDomain(domain);
        const structuredData = this.structuredData.setDomain(domain);
        const products = this.products.setDomain(domain);
        const content = this.content.setDomain(domain);
        const questions = this.questions.setDomain(domain);

        const { videos } = this;
        const pageAttributes = { ...{}, ...JSON.parse(JSON.stringify(attributes)) };
        pageAttributes.part.part_name = encodeURIComponent(pageAttributes.part.part_name);

        const params = {
            part: attributes.part.part_name,
        };

        const unbxdParams = convertToUNBXDFormat(attributes, query);
        unbxdParams.seo = true;
        const productSearchPromise = products.CIOBrowseSearch({ query, filterValue: attributes.part.part_name, unbxdParams, request, filterName: 'part', hiddenFacets: ['make'] })

        const rtpiPromise = productSearchPromise
            .then((productList: { productIds: [] }) => products.getUpdatedPrices(productList.productIds, domain))
            .catch((error) => {
                Logger.error(error);

                return {};
            });

        const ratingPromise = productSearchPromise
            .then((productList: { productIds: [] }) => {
                if (!('productIds' in productList)) {
                    return null;
                }
                const productIds = [...[], ...productList.productIds];

                return structuredData.getRatings(productIds);
            });

        const reviewPromise = productSearchPromise
            .then((productList: { productIds: [] }) => {
                const { productIds } = productList;
                if (!productList || (Array.isArray(productIds) && productIds.length < 1)) {
                    return null;
                }

                return this.customerReview.getReviews(productList, pageType, query.uri, 1, false);
            });

        const partKey = this._getData(attributes, 'part.part') || '';


        // const relatedDataParams = {
        //     part: encodeURIComponent(attributes.part.part_name),
        // };
        const relatedDataPromise = productSearchPromise.then(({refinements: { available }}) => this.getCIORelatedData({part:attributes.part.part_name,pageType:'part', availableRefinements: available}))
        const pimcoreData = this._getData(page, 'contents.pimcore_data', {});
        const blogPosts = blog
            ? this.blogs.getPostViaTags({ part: partKey }, pageType).catch(compositeErrorHandler)
            : undefined;

        const contentParams = { uri: query.uri, pageType, attributes };
        const contentPromise = content.getArticles(query.uri, pageType, attributes)
            .catch(error => content._emptyArticle(contentParams, error))
            .catch(compositeErrorHandler);
        const relatedPartsPromise = blog
            ? productSearchPromise.then((productList: { productIds: [], items?}) => {
                const { items } = productList;
                if (!productList || (Array.isArray(items) && items.length < 1)) {
                    return null;
                }
                const topLevel = items[0].topLevelCategory ?? '';
                const secondLevel = items[0].category ?? '';

                const levelParam = { topLevel, secondLevel };
                const elsPartcategoriesParam = queryString.stringify(
                    { vehicle: {}, ...levelParam }, { encodeValuesOnly: true },
                );

                const relatedParts = category.getElsRelatedParts(elsPartcategoriesParam,
                    { part: params.part })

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

        const popularProducts = blog ? productSearchPromise
            .then((productList: { productIds: [] }) => products.getPopularProduct(productList,
                unbxdParams, 6, 'Brand', pageType)).catch(compositeErrorHandler) : undefined;

        return [
            productSearchPromise.catch(compositeErrorHandler),
            rtpiPromise.catch(compositeErrorHandler),
            relatedDataPromise,
            relatedPartsPromise,
            meta.getByPage(Metas.PART, params, pimcoreData).catch(compositeErrorHandler),
            breadcrumbs.getByPage(Breadcrumbs.PART, params).catch(compositeErrorHandler),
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

    _getData(object, path, defaultValue?) {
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

    getCIORelatedData({
        pageType,
        availableRefinements,
        part = "",
    }: {
        part: string;
        model?: string;
        pageType: string;
        availableRefinements: Array<{
            facetName: string;
            values: Array<{ text: string; numRec: number }>;
        }>;
    }) {
        const brandRefinement = availableRefinements.find(
            (refinement) => refinement.facetName === "brand"
        );
        const makeRefinement = availableRefinements.find(
            (refinement) => refinement.facetName === "make"
        );
    
        const allBrand = brandRefinement?.values || [];
        const allMake = makeRefinement?.values || [];
    
        const brandKeys = (allBrand.map((make) => make.text) || [])
        const makeKeys = (allMake.map((make) => make.text) || [])
    
        const { shopByMakes, shopByBrands } = formatSeoRefinementsResp(pageType, {
            makes: makeKeys,
            brands: brandKeys,
            part,
        });
    
        return { shopByMakes, shopByBrands };
    }
}
