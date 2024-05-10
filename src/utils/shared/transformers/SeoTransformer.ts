import {
    _, merge, get, each,
} from 'lodash';
import {
    generateProductUri,
    seoEncode,
} from '../core/helpers';
import Image from '../core/Image';
import Formatter from '../core/library/seo/url/formatter';
import PageTransformer from './PageTransformer';
import ArticleTransformer from './ArticleTransformer';
import { Product } from '../../../modules/search/search.type';

export default class SeoTransformer {

    formatter: Formatter;
    pageTransformer: PageTransformer;
    articleTransformer: ArticleTransformer;

    /**
   * Create SeoTransformer instance
   */
    constructor() {
        this.formatter = new Formatter();
        this.pageTransformer = new PageTransformer();
        this.articleTransformer = new ArticleTransformer();
    }

    /**
   * Retrieve article data and transform it
   *
   * @param {Object} make
   *
   * @returns {Array<Object>}
   */
    article(makes) {
        return this._transform(makes, 'article');
    }

    /**
   * Retrieve the Categories and Products list
   *
   * @param {Object} results
   *
   * @returns {Array}
   */
    categoryProducts(results) {
        return this._transformCategoryProducts(results);
    }

    getCategories(results) {
        return results;
    }

    /**
   * Retrieve the Article Data
   *
   * @param {Object} results
   *
   * @returns {Array}
   */
    getArticleData(results) {
        return results;
    }

    /**
   * Retrieve the Article Data
   *
   * @param {Object} results
   *
   * @returns {Array}
   */
    getContents(results) {
        return results;
    }

    /**
   * Retrieve the SEO Year
   *
   * @param {Object} results
   * @param {Object} queryAttr
   * @param {Object} vehicleParams
   *
   * @returns {Array}
   */
    getSeoYear(results, queryAttr, vehicleParams) {
        const vehicleAttribute = merge({}, vehicleParams);

        if (_.isEmpty(vehicleAttribute)) {
            vehicleAttribute.make = _.get(queryAttr, 'make', '');
            vehicleAttribute.model = _.get(queryAttr, 'model', '');
        }

        const years = this.formatter.mapYearsToPartMakeModel(
            results,
            _.get(queryAttr, 'part', ''),
            _.get(queryAttr, 'make', ''),
            _.get(queryAttr, 'model', ''),
            _.get(queryAttr, 'site', ''),
        );

        return years;
    }

    /**
   * Aggregate All years from Product collection.
   *
   * @param {Object} collection
   * @param {Object} products
   *
   * @return {Object}
   */
    getAllSeoYears(collection = [], products = [], uri) {
        let formatted = [];
        const cleanYears = [];
        _.each(products, (product) => {
            /*
       * @description: Extract years from $fitNotes
       * */
            const fitNotes = _.get(product, 'fitNotes', []);
            _.each(fitNotes, (fitnote) => {
                const yearString = _.get(fitnote, 'year', false);
                const yearList = _.split(yearString, '-');
                const from = _.trim(_.get(yearList, [0], false));
                const to = _.trim(_.get(yearList, [1], false));
                let years = [];
                /*
         * @description: Get range years.
         * */
                if (to > from && (from !== false && to !== false)) {
                    years = this._getBetween(from, to);
                    formatted = _.concat(formatted, years);
                }
            });
        });

        _.each(collection, (shopByYear) => {
            cleanYears.push(shopByYear.text);
        });

        /*
     * @description: Unique collection then sort in descending.
     * */
        formatted = _.uniq(_.concat(formatted, cleanYears)).sort((a, b) => b - a);

        return this.formatSeoYears(formatted, uri);
    }

    /**
   * Generate All Years in between.
   *
   * @param {Date} from
   * @param {Date} to
   *
   * @return {Array}
   */
    _getBetween(from = 0, to = 0) {
        const between = [];

        const diff = to - from;
        let tempYear = from;
        // eslint-disable-next-line no-plusplus
        for (let counter = 0; counter <= diff; counter++) {
            between.push(_.toString(tempYear));
            // eslint-disable-next-line no-plusplus
            tempYear++;
        }

        return between;
    }

    transformShopByYears(years = [], make = '', model = '') {
        const shopByYears = [];
        _.each(years, (year) => {
            shopByYears.push({
                link: year.link,
                text: `${year.text} ${make} ${model}`,
                year: parseInt(year.text, 10),
            });
        });

        return shopByYears;
    }

    /**
   * Format all seo years with fitment to shopByYears format
   *
   * @param {array} years
   * @param {string} uri
   *
   * @return {Array}
   */
    formatSeoYears(years = [], uri = '') {
        const shopByYears = [];
        let cleanUri = uri;

        if (uri.endsWith('/')) {
            cleanUri = uri.slice(0, -1);
        }

        _.each(years, (year) => {
            if (year >= 1985) {
                shopByYears.push({
                    link: `${cleanUri}/${year}`,
                    text: year,
                });
            }
        });

        return shopByYears;
    }

    /**
   * Returns the related category result
   *
   * @param {Object} results
   *
   * @returns {Object}
   */
    getBrandPart(results) {
        const res = [];

        _.each(results, (item) => {
            res.push({
                text: item.part_name,
                image: '',
                link: '',
            });
        });

        return res;
    }

    /**
   * Search for the product/listing/hose and everything thanks t from
   *
   * @param {Object} results
   *
   * @returns {Object}
   */
    search(results) {
        return this._transformRefinements(results.value.getRefinements.value);
    }

    /**
   * Transform into Categories and Products node based from the collection parameter
   *
   * @param {Object<Array>} collection
   * @param {String} domain
   *
   * @returns {Array}
   */
    _transformCategoryProducts(collection, domain?) {
        if (!_.isObject(collection)) {
            return {};
        }

        const subCategories = this._transformCategories(collection.getCategories);
        const products = this._transformProducts(collection.getProducts, domain);

        return {
            subCategories,
            products,
        };
    }

    transformDocumentPage(results) {
        if (!_.isObject(results)) {
            return {};
        }

        let articleHeading = '';

        _(results.attributes).keys().each((key) => {
            const nodeName = `${key}_name`;
            const attrValue = _.get(results.attributes[key], nodeName, '');
            articleHeading += `${attrValue} `;
        });
        _.set(results, 'articles.data', this.pageTransformer.transformArticles(results));
        _.set(results, 'articles.header', `${articleHeading.trim()} Guides`);
        _.set(results, 'summary.data', this.pageTransformer.transformElement(results, 'summary'));

        return results;
    }

    transformHomeStaticData(results, domain) {
        if (!_.isObject(results)) {
            return {};
        }

        const makesSet = [];
        const partsSet = [];
        const brandsSet = [];
        const popularSearchesSet = [];
        const whyChooseSet = [];
        const customersSayingSet = [];

        // Makes
        _.forEach(results.makes, (makeItem) => {
            makesSet.push({
                text: makeItem,
                image: Image.url(makeItem, domain),
                link: `/${seoEncode(makeItem)}`,
            });
        });
        // Parts
        _.forEach(results.parts, (partItem) => {
            partsSet.push({
                text: partItem,
                image: Image.url(partItem, domain),
                link: `/${seoEncode(partItem)}`,
            });
        });
        // Brands
        _.forEach(results.brands, (brandItem) => {
            brandsSet.push({
                text: brandItem,
                image: Image.url(brandItem, domain),
                link: `/${seoEncode(brandItem)}`,
            });
        });
        // Popular Searches
        _.forEach(results.popularSearches, (popularSearchItem) => {
            popularSearchesSet.push({
                text: popularSearchItem[0],
                link: popularSearchItem[1],
            });
        });
        // Why Choose
        _.forEach(results.whyChoose, (item) => {
            whyChooseSet.push({
                title: _.get(item, 'title.data', ''),
                image: _.get(item, 'imgWhychoose.data', ''),
                description: _.get(item, 'description.data', ''),
            });
        });
        // Customers Saying
        _.forEach(results.customersSaying, (item) => {
            let date: Date | string = new Date(_.split(_.get(item, 'ratingSourceDate.data.date', ''), ' ')[0]);
            const dateArr = _.split(date, ' ');
            date = `${dateArr[1]} ${dateArr[2]}, ${dateArr[3]}`;

            customersSayingSet.push({
                rating: _.get(item, 'rating.data', ''),
                description: _.get(item, 'ratingDescription.data', ''),
                user: _.get(item, 'ratingUser.data', ''),
                source: _.get(item, 'ratingSource.data', ''),
                date,
                image: _.get(item, 'imgCustomersSaying.data', ''),
                overallSatisfaction: _.get(item, 'overallSatisfaction.data', ''),
                seeAllRatings: _.get(item, 'seeAllRatings.data', ''),
            });
        });


        return {
            shopByPopularParts: partsSet,
            shopByTopBrands: brandsSet,
            featuredMakes: makesSet,
            categoryOrders: results.categories,
            popularSearches: popularSearchesSet,
            whyChoose: whyChooseSet,
            customersSaying: customersSayingSet,
        };
    }

    /**
   * Transform record into expected categories object output
   *
   * @param {Object<Array>} collection
   *
   * @return {Array<Object>}
   */
    _transformCategories(collection) {
        const categories = [];

        _.each(collection, (category) => {
            categories.push({
                name: category.name,
                link: category.link,
            });
        });

        return categories;
    }

    /**
   * Transform record into expected products object output
   *
   * @param {Object<Array>} collection
   * @param {String} domain
   *
   * @return {Array<Object>}
   */
    _transformProducts(collection, domain) {
        const products: Product = {} as Product;

        // products.refinements = this._transformRefinements(collection.value.getRefinements.value);
        products.items = this._transformItems(
            collection.value.records,
            collection.value.miscAttributes,
            domain,
        );
        products.resultCount = collection.value.MetaInfo['Total Number of Matching Records'];
        products.pagination = this._transformPagination(collection.value.MetaInfo);
        products.sortBy = 'Best Match';

        return products;
    }

    /**
   * Returns the list of breadcrumb for the said page
   *
   * @param {Array<Object>} breadcrumbs
   *
   * @return {Array<Object>}
   */
    _transformBreadcrumbs(breadcrumbs) {
        const res = [];

        _.each(breadcrumbs, (breadcrumb) => {
            res.push({
                name: breadcrumb.text,
                link: breadcrumb.url,
            });
        });

        return res;
    }

    /**
   * Transform object into pageination
   *
   * @param {Object} metaInfo
   *
   * @return {Object}
   */
    _transformPagination(metaInfo) {
        return {
            numberOfPages: metaInfo['Number of Pages'],
            currentPage: metaInfo['Page Number'],
            productsPerPage: metaInfo['Number of Records per Page'],
        };
    }

    /**
   * Rettrieve the product items from the list and formats it
   *
   * @param {Array<Object>} items
   * @param {domain} items
   *
   * @return {Array<Object>}
   */
    _transformItems(items, attributes, domain) {
        const itemList = [];

        _.each(items, (itemValue) => {
            itemList.push({
                id: _.get(itemValue, 'id', ''),
                uid: _.get(itemValue, 'UID', ''),
                pid: _.get(itemValue, 'pid', ''),
                productId: _.get(itemValue, 'productId', ''),
                sku: _.get(itemValue, 'sku', ''),
                mfrNumber: _.get(itemValue, 'mfr_number', ''),
                description: _.get(itemValue, 'description', ''),
                brand: _.get(itemValue, 'brand', ''),
                part: _.get(itemValue, 'part', ''),
                isUniversal: _.get(itemValue, 'universal', '0') !== '0',
                isWorldpac: _.get(itemValue, 'worldpac', '0') !== '0',
                isNew: _.get(itemValue, 'is_new', 0) !== 0,
                publishChannelId: _.get(itemValue, 'publish_channel_id', 0),
                pricing: {
                    shipping: _.get(itemValue, 'pricing.shipping', 0).toFixed(2),
                    handling: _.get(itemValue, 'pricing.handling', 0).toFixed(2),
                    specialPrice: _.get(itemValue, 'pricing.special_price', 0).toFixed(2),
                    saveAmount: _.get(itemValue, 'pricing.save_amount', 0).toFixed(2),
                    savePercent: _.get(itemValue, 'pricing.save_percent', 0).toFixed(2),
                    regularPrice: _.get(itemValue, 'pricing.regular_price', 0).toFixed(2),
                    listPrice: _.get(itemValue, 'pricing.list_price', 0).toFixed(2),
                    corePrice: _.get(itemValue, 'pricing.core', 0).toFixed(2),
                    shippingFactor: _.get(itemValue, 'pricing.shipping_factor', ''),
                },
                warranty: _.get(itemValue, 'product_attributes.Warranty', ''),
                productUri: generateProductUri(itemValue),
                productImageUrl: Image.url(`${_.get(itemValue, 'sku', '')}_1`, domain),
                skuTitle: _.get(itemValue, 'sku_title', ''),
                productAttributes: this._transformAttributes(_.get(itemValue, 'product_attributes', [])),
                skuStatus: _.get(itemValue, 'sku_status', ''),
                bestSeller: _.get(itemValue, 'bestseller', 0) !== 0,
                isClearance: _.get(itemValue, 'isClearance', 0) !== 0,
                isMadeToOrder: _.get(itemValue, 'isMadeToOrder', 0) !== 0,
                isPlBrand: _.get(itemValue, 'isPlBrand', 0) !== 0,
                topLevelCategory: _.get(itemValue, 'wpn_ptl_name', ''),
                category: _.get(itemValue, 'wpn_cat_name', ''),
                subCategory: _.get(itemValue, 'wpn_scat_name', ''),
                fitNotes: this._transformFitNotes(
                    _.get(itemValue, 'fitNotes', [],
                        _.get(itemValue, 'notes', '')),
                ),
                isVendor: _.get(itemValue, 'isVendor', 0) !== 0,
                vehicleFitment: _.get(itemValue, 'combos', []),
            });
        });

        return itemList;
    }

    /**
   * Retrieve the attributes details and formats it
   *
   * @param {Array<Object>} attributes
   *
   * @return {Array<Object>}
   */
    _transformAttributes(attributes) {
        const productAttributes = [];

        _.each(attributes, (attribute, key) => {
            productAttributes.push({
                label: key,
                value: attribute,
            });
        });

        return productAttributes;
    }

    /**
   * Retrieve the attributes details and formats it
   *
   * @param {Array<Object>} attributes
   *
   * @return {Array<Object>}
   */
    _transformFitNotes(fitments, note?) {
        const fitmentItems = [];

        _.each(fitments, (fitment) => {
            fitmentItems.push({
                year: _.get(fitment, 'year', ''),
                make: _.get(fitment, 'make', ''),
                model: _.get(fitment, 'model', ''),
                submodel: _.get(fitment, 'submodel', ''),
                engine: _.get(fitment, 'engine', ''),
                fnotes: note,
            });
        });

        return fitmentItems;
    }

    /**
   * Retrieve Refinements data and Transform its data into a new output format
   *
   * @param {Array<Object>} refinements
   *
   * @return {Object}
   */
    _transformRefinements(refinements) {
        const resultRefinements = {
            selected: [],
            available: [],
        };

        if (refinements.selectedRefinements !== null) {
            resultRefinements.selected.push({
                name: refinements.selectedRefinements[0].name,
                value: refinements.selectedRefinements[0].value,
                link: refinements.selectedRefinements[0]['Removal Link'],
            });
        }

        _.each(refinements, (refinementType, key) => {
            if (refinementType === null || !('link' in refinementType)) {
                return;
            }

            const value = [];

            _.each(refinementType.link, (refineObj, refinekey) => {
                value.push({
                    text: refinekey,
                    link: refineObj.Link,
                    numRec: refineObj.NumRecs,
                });
            });
            resultRefinements.available.push({
                name: key,
                values: value,
            });
        });

        return resultRefinements;
    }

    /**
   * Transform collection base from the key.
   *
   * @param {Object<Array>} collection
   * @param {String} key
   *
   * @returns {Array}
   */
    _transform(collection, key) {
        if (!_.isObject(collection)) {
            return [];
        }

        const result = [];

        if (key in collection) {
            result.push(collection[key]);
        }

        return result;
    }

    /**
   * Transform seorefinements api response of elastic server.
   *
   * @param {Object} data
   *
   * @returns {Array}
   */
    getRefinedData(data) {
        return _.get(data, 'data.data', []);
    }

    transformShopByModels(shopBYmodels, featuredModels) {
        const data = _.clone(shopBYmodels);
        _.each(featuredModels, (item) => {
            const link = _.get(item, 'link', false);
            if (link) {
                const result = _.filter(data, { link });
                if (link === _.get(result, '[0].link')) {
                    _.remove(data, { link });
                }
            }
        });

        return data;
    }


    _getFeaturedModels(pageType, topMakeModels = [], part = null) {
        const result = [];
        const cloudinaryFallback = 'https://cld.partsimg.com/image';
        const defaultImage = `${process.env.CP_BASE_IMAGE_URL || cloudinaryFallback}/upload/c_pad,w_400,h_220,b_white,e_colorize:0,co_rgb:282832,f_auto,q_auto,dpr_auto/l_v1:carparts:banners:hs-background_new,c_fill,w_400,h_220,e_colorize:0,co_rgb:282832,g_west,x_0,f_auto,q_auto,dpr_auto/l_v1:carparts:images:sg2,h_220/carparts/banners/seo/1`;
        let ctr = 1;
        const maxResult = 8;
        const makeModelsWithImages = _.filter(topMakeModels, { image: true });

        each(makeModelsWithImages, (MakeModels) => {
            const partname = (part) ? seoEncode(part) : null;
            const make = get(MakeModels, 'make', '');
            const model = get(MakeModels, 'model', '');
            const hasImage = get(MakeModels, 'image', false);

            const urlData = [partname, seoEncode(make), seoEncode(model)];
            const url = `${_.join(_.filter(urlData, row => row !== null), '/')}`;
            const title = part ? `${make} ${model} ${part}` : `${make} ${model} Parts`;
            const alt = part ? `${make} ${model}` : `${make} ${model}`;
            const text = part ? title : `${title} Parts`;
            const image = this.articleTransformer._getCloudinaryImage(pageType, MakeModels);
            const link = `/${url}`.toLowerCase();

            const data = {
                hasImage,
                title,
                text,
                alt,
                link,
                image,
                defaultImage,
            };

            if (ctr <= maxResult) {
                result.push(data);
            }

            ctr += 1;
        });

        return result;
    }
}
