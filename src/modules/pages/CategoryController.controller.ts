import queryString from 'qs';
import BaseController from '../../utils/shared/BaseController';
import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import CategoryService from '../../utils/shared/Category';
import Meta from '../../utils/shared/Meta';
import StrapiWidget from '../../utils/shared/StrapiWidget';
import WidgetsConfig from '../../utils/shared/configs/services/widgets';
import Vehicle from '../../utils/shared/Vehicle';
import Breadcrumb from '../../utils/shared/Breadcrumb';
import Videos from '../../utils/shared/Videos';
import Blogs from '../../utils/shared/Blog';
import Content from '../../utils/shared/Content';
import Headings from '../../utils/shared/Headings';
import { convertToUNBXDFormat, decode } from '../../utils/shared/core/helpers';
import Products from '../../utils/shared/Products';
import CustomerReview from '../../utils/shared/CustomerReview';
import CustomerReviewConfig from '../../utils/shared/configs/services/turnto';


export default class CategoryController extends BaseController {
    metas: Meta;
    widgets: StrapiWidget;
    breadcrumb: Breadcrumb;
    categories: CategoryService;
    vehicles: Vehicle;
    videos: Videos;
    blogs: Blogs;
    headings: Headings;
    products: Products;
    customerReview: CustomerReview;
    content: Content;
    customerReviewSwitch: boolean;
    /** @inheritdoc */
    constructor() {
        super();
        this.metas = new Meta();
        this.widgets = new StrapiWidget();
        this.breadcrumb = new Breadcrumb();
        this.categories = new CategoryService();
        this.vehicles = new Vehicle();
        this.videos = new Videos();
        this.blogs = new Blogs();
        this.headings = new Headings();
        this.products = new Products();
        this.customerReview = new CustomerReview();
        this.content = new Content();
        this.customerReviewSwitch = this._get(CustomerReviewConfig,
            'KILLSWITCH.CATEGORY', false);
    }

    /**
   * List Categories depending on the supplied tier.
   * @param request
   * @param domain
   * @param otherData
   * @returns {Promise<*>}
   */
    async index(request, domain, otherData) {
        const data = this._parseCategory(otherData);
        const blog = this._get(request, 'query.blog', '1') === '1';

        let vehicle = {};
        let engineData = '';

        if (typeof request.query.vehicle !== 'undefined') {
            if (typeof request.query.vehicle.cylinders !== 'undefined') {
                engineData = `${request.query.vehicle.cylinders} Cyl `;
                if (typeof request.query.vehicle.liter !== 'undefined') {
                    engineData += `${request.query.vehicle.liter}L`;
                }
            }
            if (typeof request.query.vehicle.engine !== 'undefined') {
                engineData = request.query.vehicle.engine;
            }

            vehicle = {
                year: request.query.vehicle.year,
                make: decode(request.query.vehicle.make),
                model: decode(request.query.vehicle.model),
                submodel: decode(request.query.vehicle.submodel),
                engine: decode(engineData),
            };
        }

        const {
            topTier,
            topTierName,
            secondTier,
            secondTierName,
        } = data;

        let passedValue = {
            key: 'first_level_category',
            value: topTier,
            nodeName: 'categories',
        };
        let videoParam = topTier;
        let categoryData: Promise<unknown> = Promise.resolve([]);
        let breadcrumbParams: object = { first_level_category: topTierName };
        let catHeader = 'Select Your Part Category';
        const vehicleObj = {};

        if (Object.keys(vehicle).length != 0) {
            const queryParam = ['year', 'make', 'model'];
            queryParam.forEach((vehVal) => {
                if (vehicle[vehVal]) {
                    vehicleObj[vehVal] = vehicle[vehVal];
                }
            });
        }
        let levelParam = {};
        let elsPartcategoriesParam = '';
        if (topTier !== undefined) {
            // Check if Second Tier is available as well.
            if (secondTier !== undefined) {
                passedValue = {
                    key: 'second_level_category',
                    value: secondTier,
                    nodeName: 'categoryParts',
                };
                levelParam = { topLevel: topTierName, secondLevel: secondTier };
                elsPartcategoriesParam = queryString.stringify(
                    { vehicle: vehicleObj, ...levelParam }, { encodeValuesOnly: true },
                );
                categoryData = this.categories.setDomain(domain)
                    .getElsCategory(elsPartcategoriesParam, 'elsCategoryParts').catch(compositeErrorHandler);
                videoParam = secondTier;
                breadcrumbParams = {
                    first_level_category: topTierName,
                    second_level_category: secondTierName,
                };
                catHeader = 'Select Your Part';
            } else {
                elsPartcategoriesParam = queryString.stringify(
                    { vehicle: vehicleObj, topLevel: topTierName }, { encodeValuesOnly: true },
                );
                categoryData = this.categories.setDomain(domain)
                    .getElsCategory(elsPartcategoriesParam, 'elsCategories').catch(compositeErrorHandler);
            }
        }

        // For YMM
        if (Object.keys(vehicle).length == 0) {
            return Promise.all(this._aggregatedCategoryByLevel(
                categoryData,
                passedValue,
                domain,
                breadcrumbParams,
                videoParam,
                otherData,
                request.query,
                vehicle,
                blog,
            )).then(([
                metas,
                widgets,
                categoryResult,
                blogs,
                breadcrumbs,
                videos,
                years,
                headers,
                reviews,
                contents,
            ]) => Promise.resolve({
                articles: this._get(contents, 'articles', {}),
                summary: this._get(contents, 'summary', {}),
                meta: this._getMetas(
                    { ...metas, title: this._get(contents, 'metaTitle') || metas.title || '' },
                    passedValue,
                    this._get(contents, 'metaDesc') || metas.description || '',
                ),
                widgets,
                breadcrumbs,
                [passedValue.nodeName]: categoryResult,
                years,
                videos,
                blogs,
                header: this._get(headers, 'page', null),
                headings: {
                    summary: this._get(headers, 'page', null),
                    categories: catHeader,
                    articles: this.headings.get('ARTICLES'),
                },
                reviews,
            }));
        }

        return Promise.all(this._aggregatedCategoryByLevel(
            categoryData,
            passedValue,
            domain,
            breadcrumbParams,
            videoParam,
            otherData,
            request.query,
            vehicle,
            blog,
        )).then(([
            metas,
            widgets,
            categoryResult,
            blogs,
            breadcrumbs,
            videos,
            years,
            headers,
            reviews,
            contents,
        ]) => Promise.resolve({
            articles: this._get(contents, 'articles'),
            summary: this._get(contents, 'summary'),
            meta: this._getMetas(metas, passedValue, this._get(otherData, 'contents.pimcore_data.description', '')),
            widgets,
            breadcrumbs,
            vehicle,
            [passedValue.nodeName]: categoryResult,
            years,
            videos,
            blogs,
            header: this._get(headers, 'page', null),
            headings: {
                summary: this._get(headers, 'page', null),
                categories: catHeader,
                articles: this.headings.articles(otherData.articles.header),
            },
            reviews,
        }));
    }

    /**
   * Overwrite default Meta Description for Category Level 1
   * @param metas
   * @param passedValue
   * @param metaDescription
   * @returns [{}]
   * @private
   */
    _getMetas(metas, passedValue, metaDescription) {
        if (passedValue.key !== 'first_level_category' || metaDescription === '') {
            return metas;
        }

        let propertyCount = 0;
        metas.tags.forEach((properties) => {
            const value = this._get(properties, 'properties[0].value', '');
            if (value === 'description') {
                metas.tags[propertyCount].properties[1].value = metaDescription;
            }
            propertyCount += 1;
        });

        return metas;
    }

    /**
   * Determine Category availability
   * @param request
   * @returns {Promise<*>}
   * @private
   */
    _parseCategory(request) {
        const { tlc, cat } = request.attributes;
        // Top Tier only
        if (typeof tlc !== 'undefined') {
            return {
                topTier: tlc.tlc_category_name,
                topTierName: tlc.tlc_category_name,
            };
        }

        // With Second Tier
        return {
            topTier: cat.tlc_category_name,
            topTierName: cat.tlc_category_name,
            secondTier: cat.cat_category_name,
            secondTierName: cat.cat_category_name,
        };
    }

    async _parseCharacters(url) {
        let data = url;
        // Remove HTML
        data = data.replace(/\.html/g, '');
        // Convert -comma- to comma
        data = data.replace(/-comma-/g, ',');
        data = data.replace(/-and-/g, '&');
        data = data.replace(/-dot-/g, '');
        data = data.replace(/_/g, ' ');

        return data;
    }

    /**
   * Aggregate Categories
   * @param categories
   * @param passedData
   * @param domain
   * @param breadcrumbParams
   * @param videoParam
   * @param otherData
   * @param query
   * @param vehicle
   * @param {boolan} blog
   * @returns {*[]}
   * @private
   */
    _aggregatedCategoryByLevel(categories,
        passedData,
        domain,
        breadcrumbParams,
        videoParam,
        otherData,
        query,
        vehicle,
        blog) {
        const metas = this.metas.setDomain(domain);
        const widgets = this.widgets.setDomain(domain);
        const breadcrumbs = this.breadcrumb.setDomain(domain);
        const videos = this.videos.setDomain(domain);
        const vehicles = this.vehicles.setDomain(domain);
        const headings = this.headings.setDomain(domain);
        const products = this.products.setDomain(domain);
        const content = this.content.setDomain(domain);
        const attributes = this._parseCategory(otherData);
        const pageType = this._get(otherData, 'page_type');

        // Determine Category Level
        let categoryLevel = WidgetsConfig.LEVEL1_CATEGORY_PAGE;
        if (passedData.key === 'second_level_category') {
            categoryLevel = WidgetsConfig.LEVEL2_CATEGORY_PAGE;
        }

        const params = { ...query, vehicle };
        params.filters = { ...query.filters, universal: false };
        params.q = attributes.secondTier || attributes.topTier;
        params.seo = true;

        const unbxdParams = convertToUNBXDFormat(attributes, params);

        const reviewPromise = !this.customerReviewSwitch ? Promise.resolve(null)
            : products.elsSearch(unbxdParams)
                .then((productList: { productIds: [] }) => {
                    const { productIds } = productList;

                    if (!productList || (Array.isArray(productIds) && productIds.length < 1)) {
                        return null;
                    }

                    return this.customerReview.getReviews(productList, pageType, query.uri);
                });

        const blogPosts = blog
            ? this.blogs.getPostViaTags({
                first_level_category: attributes.topTier || '',
                second_level_category: attributes.secondTier || '',
            }, 'first_level_category').catch(compositeErrorHandler)
            : undefined;

        const contentParams = { uri: query.uri, pageType, attributes };
        const contentPromise = content.getArticles(query.uri, pageType, attributes)
            .catch(error => content._emptyArticle(contentParams, error))
            .catch(compositeErrorHandler);

        return [
            metas.getByPage(passedData.key, {
                [passedData.key]: passedData.value,
            }).catch(compositeErrorHandler),
            widgets.getByPage(categoryLevel),
            categories.catch(compositeErrorHandler),
            blogPosts,
            breadcrumbs.getByPage(passedData.key, breadcrumbParams).catch(compositeErrorHandler),
            videos.getCategoryVideo(videoParam).catch(compositeErrorHandler),
            vehicles.elsPageYears().catch(compositeErrorHandler),
            headings.getPageHeader('category', otherData).catch(compositeErrorHandler),
            reviewPromise.catch(compositeErrorHandler),
            contentPromise,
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
