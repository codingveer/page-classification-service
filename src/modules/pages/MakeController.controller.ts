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
import Metas from '../../utils/shared/configs/services/metas';
import VideosConfig from '../../utils/shared/configs/services/videos';
import { convertToUNBXDFormat } from '../../utils/shared/core/helpers';
import { makes as PrunedMakes } from '../../utils/shared/configs/pruned';
import ArticleTransformer from '../../utils/shared/transformers/ArticleTransformer';
import SeoTransformer from '../../utils/shared/transformers/SeoTransformer';
import CustomerQuestions from '../../utils/shared/CustomerQuestions';
import topModels from '../../utils/shared/configs/static/top/makemodel.json';
import { formatSeoRefinementsResp } from '../seo/seo.service';
export default class MakeController extends BaseController {
    vehicles: Vehicle;
    widgets: StrapiWidget;
    blogs: Blogs;
    breadCrumb: Breadcrumb;
    meta: Meta;
    videos: Videos;
    headings: Headings;
    seo: Seo;
    structuredData: StructuredData;
    products: Products;
    customerReview: CustomerReview;
    content: Content;
    articleTransformer: ArticleTransformer;
    questions: CustomerQuestions;
    seoTransformer: SeoTransformer;

    /** @inheritdoc */
    constructor() {
        super();
        this.vehicles = new Vehicle();
        this.widgets = new StrapiWidget();
        this.blogs = new Blogs();
        this.breadCrumb = new Breadcrumb();
        this.meta = new Meta();
        this.videos = new Videos();
        this.headings = new Headings();
        this.seo = new Seo();
        this.structuredData = new StructuredData();
        this.headings = new Headings();
        this.products = new Products();
        this.customerReview = new CustomerReview();
        this.content = new Content();
        this.articleTransformer = new ArticleTransformer();
        this.questions = new CustomerQuestions();
        this.seoTransformer = new SeoTransformer();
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
        const makeModels = topModels.filter(model => model.make.toLowerCase() === make.toLowerCase()) || [];
        const featuredModels = topModels.filter(model => model.make.toLowerCase() === make.toLowerCase());
        let featuredModelsData = this.seoTransformer._getFeaturedModels('make', featuredModels);
        featuredModelsData = featuredModelsData.sort((a, b) => {
            const titleA = a.title.toLowerCase();
            const titleB = b.title.toLowerCase();

            if (titleA < titleB) return -1;
            if (titleA > titleB) return 1;
            return 0;
        });


        const makeName = this._get(page, 'attributes.make.make_name', '');

        const result = await Promise.all(this._aggregatedCall(
            domain,
            page,
            request.query,
            blog,
            request,
            featuredModels
        )).then(([
            relatedData,
            breadcrumbs,
            products,
            meta,
            videos,
            headers,
            reviews,
            blogs,
            contents,
            questions,
            popularProducts,
        ]) => {
            const fetchedTopParts = relatedData.topParts;
            const fetchedShopByModels = relatedData.shopByModels;

            return Promise.resolve({
                summary: this._get(contents, 'summary', {}),
                featuredModels: featuredModelsData,
                heroshot: this.articleTransformer._getHeroshotBanner(page.attributes, this._get(page, 'page_type'), 0, [], makeModels),
                articles: this.articleTransformer.transform(this._get(contents, 'articles'), page.attributes, makeModels, this._get(page, 'page_type')),
                breadcrumbs,
                products,
                header: 'Select Your Vehicle Part',
                headings: {
                    summary: this.headings.topParts(this._get(headers, 'page', null)),
                    articles: this.headings.getcompiled('ARTICLES_PARTIAL',
                        { subject: `${makeName}` }, 'Parts'),
                    shopByModels: this.headings.get('SHOP_BY_MODELS'),
                    topParts: 'Select Your Vehicle Part',
                    videos: VideosConfig.heading,
                    reviews: this.headings.get('REVIEWS'),
                },
                meta: { ...meta, title: contents.metaTitle || meta.title || '' },
                topParts: fetchedTopParts,
                shopByModels: this.seo.transformShopByModels(fetchedShopByModels, featuredModelsData),
                videos,
                structuredData: this.structuredData.setDomain(domain).generate({
                    BreadcrumbList: breadcrumbs,
                }),
                reviews: this.customerReview.postFormatter(reviews, vehicle),
                blogs,
                questions,
                popularProducts,
            });
        });

        if (result?.meta?.tags && !(PrunedMakes.includes(make))) {
            result['canonicalUri'] = '';
            result.meta.tags.push(this.meta.noIndexNoFollow());
        }
        result['attributes'] = this._get(page, 'attributes');

        return result;
    }

    /**
   * Aggregate service calls for make page.
   *
   * @param {String} domain
   * @param {Object} page
   * @param {Object} query
   * @param {boolean} blog
   *
   * @return {Array}
   */
    _aggregatedCall(domain, page, query, blog, request, featuredModels) {
        const attributes = this._get(page, 'attributes');
        const pageType = this._get(page, 'page_type');

        const breadCrumb = this.breadCrumb.setDomain(domain);
        const meta = this.meta.setDomain(domain);
        const headings = this.headings.setDomain(domain);
        const products = this.products.setDomain(domain);
        const content = this.content.setDomain(domain);

        const { videos } = this;
        const pageAttributes = { ...{}, ...attributes };
        // pageAttributes.make.make_name = encodeURIComponent(pageAttributes.make.make_name);

        const requestDataAttribute = {
            make: attributes.make.make_name,
        };

        const params = { ...query, vehicle: undefined };
        params.filters = { ...query.filters, universal: false };

        const unbxdParams = convertToUNBXDFormat(attributes, params);
        unbxdParams.seo = true;
        unbxdParams.itemperpage = 1;
        const questions = this.questions.setDomain(domain);
        const productSearchPromise = products.CIOBrowseSearch({ query, filterValue: pageAttributes.make.make_name, unbxdParams, request, filterName: 'make', hiddenFacets: ['model'] })

        const reviewPromise = productSearchPromise
            .then((productList: { productIds: [] }) => {
                const { productIds } = productList;

                if (!productList || (Array.isArray(productIds) && productIds.length < 1)) {
                    return null;
                }

                return this.customerReview.getReviews(productList, pageType, query.uri, 1, false);
            });

        const makeKey = this._get(attributes, 'make.make') || '';

        const popularProducts = blog ? productSearchPromise
            .then((productList: { productIds: [] }) => products.getPopularProduct(productList, unbxdParams, 6, 'Part',
                pageType)).catch(compositeErrorHandler) : undefined;

        // const relatedDataParams = {
        //     make: encodeURIComponent(attributes.make.make_name),
        // };
        // const relatedDataPromise = seo.getRelatedData(pageType, relatedDataParams)
        //     .catch(compositeErrorHandler);
        const pimcoreData = this._get(page, 'contents.pimcore_data', {});
        const blogPosts = blog
            ? this.blogs.getPostViaTags({ make: makeKey }, pageType).catch(compositeErrorHandler)
            : undefined;

        const contentParams = { uri: query.uri, pageType, attributes };
        const contentPromise = content.getArticles(query.uri, pageType, attributes)
            .catch(error => content._emptyArticle(contentParams, error))
            .catch(compositeErrorHandler);

        const customerQuestions = blog ? productSearchPromise
            .then((productList: { productIds: [] }) => {
                const { productIds } = productList;
                if (!productList || (Array.isArray(productIds) && productIds.length < 1)) {
                    return null;
                }

                return questions.getAggregatedQuestions(productList, pageType);
            }) : undefined;

        const relatedData = productSearchPromise.then(({refinements: { available }}) => this.getCIORelatedData({make:attributes.make.make_name,pageType:'make', availableRefinements: available, featuredModels}))


        return [
            relatedData,
            breadCrumb.getByPage(
                BreadcrumbConfig.MAKE, requestDataAttribute,
            ).catch(compositeErrorHandler),
            productSearchPromise.catch(compositeErrorHandler),
            meta.getByPage(
                Metas.MAKE, requestDataAttribute, pimcoreData,
            ).catch(compositeErrorHandler),
            videos.getCommon().catch(compositeErrorHandler),
            headings.getPageHeader(pageType, requestDataAttribute).catch(compositeErrorHandler),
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
    }

    getCIORelatedData({
        pageType,
        availableRefinements,
        make = "",
        featuredModels,
    }: {
        make: string;
        model?: string;
        pageType: string;
        availableRefinements: Array<{
            facetName: string;
            values: Array<{ text: string; numRec: number }>;
        }>;
        featuredModels: Array<{ model: string }>;
    }) {
        const partRefinement = availableRefinements.find(
            (refinement) => refinement.facetName === "part"
        );
        const modelRefinement = availableRefinements.find(
            (refinement) => refinement.facetName === "model"
        );
    
        const allParts = partRefinement?.values || [];
        const allModel = modelRefinement?.values || [];
    
        const partKeys = (allParts.map((part) => part.text) || []).slice(0, 48);
        const featuredModelSet = new Set(
            featuredModels.map((modelData) => modelData.model)
        );
    
        const modelKeys = [];
        for (const part of allModel) {
            if (part.text && !featuredModelSet.has(part.text)) {
                modelKeys.push(part.text);
                if (modelKeys.length === 18) break;
            }
        }
    
        const { topParts, shopByModels } = formatSeoRefinementsResp(pageType, {
            part: partKeys,
            model: modelKeys,
            make,
        });
    
        return { topParts, shopByModels };
    }
}
