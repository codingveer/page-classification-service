import _, { isArray } from 'lodash';
import { INTERNAL_SERVER_ERROR } from 'http-status-codes';
import CommonTasks from './CommonTasks';
import Meta from '../Meta';
import Breadcrumb from '../Breadcrumb';
import StructuredData from '../StructuredData';
import Catalog from '../Catalog';
import Headings from '../Headings';
import Videos from '../Videos';
import CustomerQuestions from '../CustomerQuestions';
import CustomerReview from '../CustomerReview';
import Blog from '../Blog';
import Inventory from '../Inventory';
import Products from '../Products';
import Config from '../configs/services/pages';
import Logger from '../core/Logger';
import { InventoryError } from '../errors/classes/api/index';
import metaConfig from '../configs/services/metas';
import breadcrumbsConfig from '../configs/services/breadcrumbs';
export default class PdpTasks extends CommonTasks {

    srvcs = this.initSrvcs({
        meta: new Meta(),
        breadcrumb: new Breadcrumb(),
        structuredData: new StructuredData(),
        headings: new Headings(),
        catalog: new Catalog(),
        videos: new Videos(),
        customerQuestions: new CustomerQuestions(),
        customerReview: new CustomerReview(),
        blog: new Blog(),
        inventory: new Inventory(),
        products: new Products(),
    });
    constructor(fields, params) {

        super(fields, params);

        this.srvcs = this.initSrvcs({
            meta: new Meta(),
            breadcrumb: new Breadcrumb(),
            structuredData: new StructuredData(),
            headings: new Headings(),
            catalog: new Catalog(),
            videos: new Videos(),
            customerQuestions: new CustomerQuestions(),
            customerReview: new CustomerReview(),
            blog: new Blog(),
            inventory: new Inventory(),
            products: new Products(),
        });

        this.map = this.initMap({
            canonicalUri: 'canonicalUri',
            breadcrumbs: 'breadcrumbs',
            header: ['header', 'meta'],
            headings: ['header', 'meta'],
            selectedAttributes: 'selectedAttributes',
            productDetails: ['productDetails', 'kitData', 'setKitData', 'upsellProducts', 'recommendedProducts'],
            vehicleFitments: 'vehicleFitments',
            videos: 'videos',
            questions: 'questions',
            reviews: 'reviews',
            articles: 'articles',
            structuredData: [
                'breadcrumbs',
                'productDetails',
                'ratings',
                'meta',
                'isOOS',
                'kitData',
                'setKitData',
                'upsellProducts',
                'recommendedProducts',
            ],
        });
    }

    async meta() {
        let tasks;
        const { domain, product, pageData } = this.params;
        const meta = this.srvcs.meta.setDomain(domain);
        const skuTitle = _.get(product, 'skuTitle', '');
        let skuFormmated = skuTitle;

        const brand = _.get(pageData, 'attributes.brand.brandName', null);
        const part = _.get(pageData, 'attributes.part.partName', null);
        const make = _.get(pageData, 'attributes.make.makeName', null);
        const model = _.get(pageData, 'attributes.model.modelName', null);
        const year = _.get(pageData, 'attributes.year.year', null);
        const sku = _.get(pageData, 'attributes.sku.sku', null);

        let skuType = product.isPlBrand ? 'SKU_PRIVATE' : 'SKU_BRANDED';
        let OENumber = '';

        _.set(tasks, 'locals.meta', meta);
        _.each(product.productAttributes, (productAttributes) => {
            if (productAttributes.label === 'Replaces OE Number') {
                OENumber = productAttributes.value;
            }
        });

        if (product.isPlBrand && OENumber === '') {
            skuType = 'SKU_PRIVATE_NO_OENUM';
        }

        if (this.params.pageType === 'ymm_sku') {
            skuType = product.isPlBrand ? 'SKU_YMM_PRIVATE' : 'SKU_YMM_BRANDED';

            if (product.isPlBrand && OENumber === '') {
                skuType = 'SKU_YMM_PRIVATE_NO_ENUM';
            }

            /* For Shoping Pages We will replace dash separator YMM_SKU  SEO-5086 */
            const currentTitle = `${year} ${make} ${model}`;
            skuFormmated = _.replace(skuTitle, `${currentTitle} - `, `${currentTitle} `);
        }
        const requestParams = {
            brand,
            part,
            make,
            model,
            year,
            sku,
        };

        const metaData: { title?, tags?} = await meta.getByPage(metaConfig[skuType], requestParams);
        let { title } = metaData;
        let metaDesc = '';


        title = _.replace(title, '{sku_title}', skuFormmated);
        title = _.replace(title, '{manufacturer_num}', _.get(product, 'mfrNumber', ''));
        metaData.title = title;

        _.some(product.productAttributes, (attr) => {
            const replacesOENumber = attr.label === 'Replaces OE Number';
            if (replacesOENumber) OENumber = attr.value;

            return replacesOENumber;
        });

        if (_.isUndefined(metaData.tags)) {
            metaData.tags = [];
        }

        _.some(metaData.tags, (tag, index) => {
            const isDescription = tag.properties[0].value === 'description';

            if (isDescription) {
                const mfrNum = _.get(product, 'mfrNumber', '');
                metaDesc = tag.properties[1].value;
                metaDesc = _.replace(metaDesc, '{manufacturer_num}', mfrNum);
                metaDesc = _.replace(metaDesc, '{oe_num}', OENumber);

                _.set(metaData, `tags.${index}.properties.1.value`, metaDesc);
            }

            return isDescription;
        });

        return metaData;
    }

    pageType() {
        const { pageType } = this.params;

        return Promise.resolve(Config[pageType] || null);
    }

    breadcrumbs() {
        const { domain, product, br } = this.params;
        const breadcrumbSrvc = this.srvcs.breadcrumb.setDomain(domain);

        if (br) {
            return breadcrumbSrvc.getByPageStatic(breadcrumbsConfig.PDP, {
                first_level_category: product.topLevelCategory,
                second_level_category: product.category,
                part: product.part,
            });
        }

        return breadcrumbSrvc.getByPage(breadcrumbsConfig.PDP, {
            first_level_category: product.topLevelCategory,
            second_level_category: product.category,
            part: product.part,
        });
    }

    ratings() {
        const { domain, pageData } = this.params;
        const structuredDataSrvc = this.srvcs.structuredData.setDomain(domain);
        const pid = _.get(pageData, 'attributes.sku.productId', null);

        return structuredDataSrvc.getRatings([pid]);
    }

    header() {
        const { domain, pageData } = this.params;
        const headingSrvc = this.srvcs.headings.setDomain(domain);
        const headerParams = {
            part: _.get(pageData, 'attributes.part.part_name', null),
            brand: _.get(pageData, 'attributes.brand.brand_name', null),
            sku: _.get(pageData, 'attributes.sku.sku', null),
        };

        return headingSrvc.getPageHeader(Config.sku, headerParams)
            .then(result => _.get(result, 'page', null));
    }

    vehicleFitments() {
        const {
            domain, pageData,
        } = this.params;

        const requestParams = {
            brand: _.get(pageData, 'attributes.brand.brandName', null),
            part: _.get(pageData, 'attributes.part.partName', null),
            make: _.get(pageData, 'attributes.make.makeName', null),
            model: _.get(pageData, 'attributes.model.modelName', null),
            year: _.get(pageData, 'attributes.year.year', null),
            sku: _.get(pageData, 'attributes.sku.sku', null),
            submodel: _.get(pageData, 'attributes.submodel.submodelName', null),
            engine: `${pageData?.attributes?.engine?.cylinders} Cyl ${pageData?.attributes?.engine?.liter}L`
        };

        const catalog = this.srvcs.catalog.setDomain(domain);
        let vehicleFitments = {};

        vehicleFitments = catalog.getElsVehicleFitments(requestParams);

        return vehicleFitments;
    }

    videos() {
        const { domain, pageData } = this.params;
        const video = this.srvcs.videos.setDomain(domain);
        const sku = _.get(pageData, 'attributes.sku.sku', null);

        return video.getVideoBySku(sku);
    }

    questions() {
        const { domain, pageData, bot } = this.params;
        const questions = this.srvcs.customerQuestions.setDomain(domain);
        const pid = _.get(pageData, 'attributes.sku.productId', null);
        const urlSegment = `/${_.get(pageData, 'attributes.sku.sku', null)}`;

        return (bot === '0' || bot === 0)
            ? null : questions.getQuestionPdp(pid, urlSegment);
    }

    reviews() {
        const {
            domain,
            pageData,
            product,
            bot,
        } = this.params;

        const reviews = this.srvcs.customerReview.setDomain(domain);
        const productListing = { items: product };
        const pid = _.get(pageData, 'attributes.sku.productId', null);
        const urlSegment = `/${_.get(pageData, 'attributes.sku.sku', null)}`;

        return (bot === '0' || bot === 0)
            ? null : reviews.getSkuReviews(pid, urlSegment, productListing);
    }

    async articles() {
        const { domain, pageData } = this.params;
        const blogSrvc = this.srvcs.blog.setDomain(domain);
        const pageType = _.get(pageData, 'page_type', null);
        const requestParams = {
            brand: _.get(pageData, 'attributes.brand.brandName', null),
            part: _.get(pageData, 'attributes.part.partName', null),
        };

        let articles = pageData.articles || {};
        const blogs = await blogSrvc.getPostViaTags(requestParams, pageType, 3);

        if (blogs) {
            if (_.isUndefined(blogs.error)) {
                _.set(articles, 'data', blogs);
            } else {
                articles = blogs;
            }
        }

        return articles;
    }

    selectedAttributes() {
        const { vehicle, pageData } = this.params;
        const { attributes } = pageData;
        const selectedAttributes: { make?, model?} = {};
        const vehicleParams = _.merge({}, vehicle);

        if ('make' in attributes || 'make' in vehicleParams) {
            selectedAttributes.make = _.get(attributes, 'make.make_name',
                _.get(attributes, 'make.makeName',
                    _.get(vehicleParams, 'make', '')));
        }

        if ('model' in attributes || 'model' in vehicleParams) {
            selectedAttributes.model = _.get(attributes, 'model.model_name',
                _.get(attributes, 'model.modelName',
                    _.get(vehicleParams, 'model', '')));
        }

        if ('year' in attributes || 'year' in vehicleParams) {
            selectedAttributes['year'] = _.get(attributes, 'year.year',
                _.get(vehicleParams, 'year', ''));
        }

        if ('brand' in attributes || 'brand' in vehicleParams) {
            selectedAttributes['brand'] = _.get(attributes, 'brand.brand_name',
                _.get(attributes, 'brand.brandName',
                    _.get(vehicleParams, 'brand', '')));
        }

        if ('sku' in attributes) {
            selectedAttributes['sku'] = _.get(attributes, 'sku.sku', '');
        }

        return Promise.resolve(selectedAttributes);
    }

    productDetails() {
        const { product, domain } = this.params;
        const { sku, part } = product;
        const productSrvc = this.srvcs.products.setDomain(domain);

        return productSrvc.getProductAssets(sku, part)
            .then(({ images, videos }) => ({ ...product, images, videos }));
    }

    isOOS() {
        const { domain, product } = this.params;
        const productId = _.get(product, 'id', null);
        const inventory = this.srvcs.inventory.setDomain(domain);

        return inventory.getInventoryById([productId])
            .then((item) => {
                const isOOS = item && _.has(item, 'stock') && _.parseInt(item.stock) < 1;

                return isOOS;
            })
            .catch((error) => {
                const code = _.isNumber(error.code) ? error.code : INTERNAL_SERVER_ERROR;
                Logger.error(new InventoryError(
                    code,
                    error.message || 'Unable to process the request.',
                    {},
                    { productId },
                ));
            });
    }

    kitData() {
        const { domain, product } = this.params;
        const productSrvc = this.srvcs.products.setDomain(domain);
        let elsKitData = null;

        const hasSetKitProductIds = Boolean(
            product.setKitProductIds
            && isArray(product.setKitProductIds)
            && product.setKitProductIds.length > 0,
        );

        if (hasSetKitProductIds) {
            const caller = 'kit';
            let vehicleData = {};
            let filterByVehicleFlag = '';

            if (!product.isKit && product?.attributes?.year) {
                vehicleData = {
                    year: _.get(product, 'attributes.year.year', null),
                    make: _.get(product, 'attributes.make.makeName', null),
                    model: _.get(product, 'attributes.model.modelName', null),
                    ...(product?.attributes?.submodel?.submodelName ? { submodel: _.get(product, 'attributes.submodel.submodelName', null) } : {}),
                    ...(product?.attributes?.submodel?.cylinders ? { cylinders: _.get(product, 'attributes.engine.cylinders', null) } : {}),
                    ...(product?.attributes?.submodel?.liter ? { liter: _.get(product, 'attributes.engine.liter', null) } : {}),
                };

                const hasVehicleData = Object.values(vehicleData).filter(item => item);
                filterByVehicleFlag = `&filterByVehicle=${Boolean(hasVehicleData.length)}`;
            }

            elsKitData = productSrvc
                ._elsGetMultipleProducts(
                    product.setKitProductIds,
                    vehicleData,
                    filterByVehicleFlag,
                    caller,
                )
        }

        return elsKitData;
    }

    upsellProducts() {
        const { domain, abCrossSell, product } = this.params;
        const productSrvc = this.srvcs.products.setDomain(domain);
        let elsCrossSellData = null;

        const hasUpSellProductIds = Boolean(
            product.upsellProductIds
            && isArray(product.upsellProductIds)
            && product.upsellProductIds.length > 0,
        );

        const shouldFetchCrossSellData = hasUpSellProductIds
            ? String(product.id) !== String(product.upsellProductIds[0])
            : false;

        if (abCrossSell === '1' && !product.isPlBrand && shouldFetchCrossSellData) {
            const caller = 'crossSell';
            const vehicleData = {
                year: _.get(product, 'attributes.year.year', null),
                make: _.get(product, 'attributes.make.makeName', null),
                model: _.get(product, 'attributes.model.modelName', null),
                submodel: _.get(product, 'attributes.submodel.submodelName', null),
                cylinders: _.get(product, 'attributes.engine.cylinders', null),
                liter: _.get(product, 'attributes.engine.liter', null),
            };
            const hasVehicleData = Object.values(vehicleData).filter(item => item);
            const filterByVehicleFlag = `&filterByVehicle=${Boolean(hasVehicleData.length)}`;

            elsCrossSellData = productSrvc
                ._elsGetMultipleProducts(
                    product.upsellProductIds,
                    vehicleData,
                    filterByVehicleFlag,
                    caller,
                ).catch((error) => {
                    Logger.error(error);

                    return null;
                });
        }

        return elsCrossSellData;
    }

    setKitData() {
        const { domain, product } = this.params;
        const productSrvc = this.srvcs.products.setDomain(domain);
        let setKitData = null;

        const hasUpsellSetKitProductIds = Boolean(
            product.upsellSetKitProductIds
            && isArray(product.upsellSetKitProductIds)
            && product.upsellSetKitProductIds.length > 0,
        );

        if (hasUpsellSetKitProductIds) {
            const caller = 'setkit';
            let vehicleData = {};
            let filterByVehicleFlag = '';

            vehicleData = {
                year: _.get(product, 'attributes.year.year', null),
                make: _.get(product, 'attributes.make.makeName', null),
                model: _.get(product, 'attributes.model.modelName', null),
                submodel: _.get(product, 'attributes.submodel.submodelName', null),
                cylinders: _.get(product, 'attributes.engine.cylinders', null),
                liter: _.get(product, 'attributes.engine.liter', null),
            };

            const hasVehicleData = Object.values(vehicleData).filter(item => item);
            filterByVehicleFlag = `&filterByVehicle=${Boolean(hasVehicleData.length)}`;


            setKitData = productSrvc
                ._elsGetMultipleProducts(
                    product.upsellSetKitProductIds,
                    vehicleData,
                    filterByVehicleFlag,
                    caller,
                ).catch((error) => {
                    Logger.error(error);

                    return null;
                });
        }

        return setKitData;
    }

    recommendedProducts() {
        const { domain, abSkuMapping, product } = this.params;
        const productSrvc = this.srvcs.products.setDomain(domain);
        let skuMappingData = null;

        const hasRecommendedProductIds = Boolean(
            product.recommendedProductId
            && isArray(product.recommendedProductId)
            && product.recommendedProductId.length > 0,
        );

        if (abSkuMapping === '1' && hasRecommendedProductIds) {
            const caller = 'skuMapping';
            let vehicleData = {};
            let filterByVehicleFlag = '';

            vehicleData = {
                year: _.get(product, 'attributes.year.year', null),
                make: _.get(product, 'attributes.make.makeName', null),
                model: _.get(product, 'attributes.model.modelName', null),
                submodel: _.get(product, 'attributes.submodel.submodelName', null),
                cylinders: _.get(product, 'attributes.engine.cylinders', null),
                liter: _.get(product, 'attributes.engine.liter', null),
            };

            const hasVehicleData = Object.values(vehicleData).filter(item => item);
            filterByVehicleFlag = `&filterByVehicle=${Boolean(hasVehicleData.length)}`;


            skuMappingData = productSrvc
                ._elsGetMultipleProducts(
                    product.recommendedProductId,
                    vehicleData,
                    filterByVehicleFlag,
                    caller,
                ).catch((error) => {
                    Logger.error(error);

                    return null;
                });
        }

        return skuMappingData;
    }
}
