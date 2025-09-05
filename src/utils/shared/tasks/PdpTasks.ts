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
import decode from '../decode';
import { formatProductAttributes } from '../../../modules/products/products.helper';
import { _get } from '../../../modules/pages/pages.controllers';
import productsHandler from '../../../modules/products/products.service';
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
            videos: 'videos',
            questions: 'questions',
            reviews: 'reviews',
            articles: 'articles',
            ...(fields.includes('vehicleFitments') ? { vehicleFitments: 'vehicleFitments' } : {}),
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
        const { domain, product, pageData, br } = this.params;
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

        this.locals.meta = meta;
        product.productAttributes = formatProductAttributes({
            attr: JSON.parse(product?.attr || "{}"),
            Location: product.Location,
            part: product.part,
            brand: product.brand,
            fitnote: [],
            allFnotes: []
        })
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

            skuFormmated = skuTitle
        }
        const requestParams = {
            brand,
            part,
            make,
            model,
            year,
            sku,
        };

        const metaData = !br ? await meta.getByPage(metaConfig[skuType], requestParams, '')
            : meta.getByPageStatic(metaConfig[skuType], requestParams);
        const { title } = metaData;
        let metaDesc = '';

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

        // return breadcrumbSrvc.getByPage(breadcrumbsConfig.PDP, {
        //     first_level_category: product.topLevelCategory,
        //     second_level_category: product.category,
        //     part: product.part,
        // });
    }

    ratings() {
        const { domain, pageData } = this.params;
        const structuredDataSrvc = this.srvcs.structuredData.setDomain(domain);
        const pid = _.get(pageData, 'attributes.sku.productId', null);

        return structuredDataSrvc.getRatings([pid], false, this.params.uri);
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
            domain, pageData, vehicle
        } = this.params;

        const requestParams = {
            brand: pageData?.attributes?.brand?.brandName || pageData?.attributes.brand.brand_name || {},
            part: pageData?.attributes?.part?.partName || pageData?.attributes?.part?.part_name || "",
            sku: pageData?.attributes.sku.sku,
            vehicle: {
                make: decode(pageData?.attributes?.make?.makeName || pageData?.attributes?.make?.make_name || vehicle?.make || ""),
                model: decode(pageData?.attributes?.model?.modelName || pageData?.attributes?.model?.model_name || vehicle?.model || ""),
                year: decode(pageData?.attributes?.year?.year || vehicle?.year || ""),
                submodel: decode(pageData?.attributes?.submodel?.submodelName || pageData?.attributes?.submodel?.submodel_name || vehicle?.submodel || ""),
                ...(pageData?.attributes?.engine?.cylinders || vehicle?.cylinders ?
                    { engine: `${pageData?.attributes?.engine?.cylinders || vehicle?.cylinders} Cyl ${pageData?.attributes?.engine?.liter || vehicle?.liter}L` } :
                    {})
            }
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
        const selectedAttributes: { make?; model?; brand?; year?; sku?; submode?; engine?; } = {};
        const vehicleParams = { ...{}, ...vehicle };

        if ("make" in attributes || "make" in vehicleParams) {
            selectedAttributes.make = decode(_get(
                attributes,
                "make.make_name",
                _get(attributes, "make.makeName", _get(vehicleParams, "make", ""))
            ));
        }

        if ("model" in attributes || "model" in vehicleParams) {
            selectedAttributes.model = decode(_get(
                attributes,
                "model.model_name",
                _get(attributes, "model.modelName", _get(vehicleParams, "model", ""))
            ));
        }

        if ("year" in attributes || "year" in vehicleParams) {
            selectedAttributes.year = _get(
                attributes,
                "year.year",
                _get(vehicleParams, "year", "")
            );
        }

        if ("brand" in attributes || "brand" in vehicleParams) {
            selectedAttributes.brand = decode(_get(
                attributes,
                "brand.brand_name",
                _get(attributes, "brand.brandName", _get(vehicleParams, "brand", ""))
            ));
        }

        if ("sku" in attributes) {
            selectedAttributes.sku = decode(_get(attributes, "sku.sku", ""));
        }

        const allSelectedAttributes = {
            ...selectedAttributes,
            submodel: decode(attributes?.submodel?.submodelName || attributes?.submodel?.submodel_name || vehicleParams?.submodel || ""),
            ...(attributes?.engine?.cylinders || vehicleParams?.cylinders ?
                { engine: decode(`${attributes?.engine?.cylinders || vehicleParams?.cylinders} Cyl ${attributes?.engine?.liter || vehicleParams?.liter}L`) } :
                {})
        }

        return Promise.resolve(allSelectedAttributes);
    }

    productDetails() {
        const {
            product, domain, cloudinaryAssets: cldAssetsParam,
        } = this.params;
        const { sku, part } = product;
        const enabledAssets = (cldAssetsParam || '').split(',');
        const productSrvc = this.srvcs.products.setDomain(domain);

        if (cldAssetsParam) {
            return productSrvc.getCloudinaryAssets(sku, {
                img: enabledAssets.indexOf('img') > -1,
                spin: enabledAssets.indexOf('spin') > -1,
                vid: enabledAssets.indexOf('vid') > -1,
                doc: enabledAssets.indexOf('doc') > -1,
            })
                .then(({ cloudinaryAssets }) => ({ ...product, cloudinaryAssets }));
        }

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
                    { productId, url: this.params.uri },
                ));
            });
    }

    async kitData() {
        const { product, section, vehicle, pageData } = this.params;
        let elsKitData = null;
        const kitType = product?.kitType === "null" ? null : product?.kitType;

        // When searched product sku is SET or KIT type sku then return its component sku's(i.e. sku's without SET or KIT in their name)
        // When searched product sku is component type sku then return its SET or KIT sku's.
        // When searched product sku is neither a component sku nor a SET or KIT sku then return empty array

        const productIds = Object.entries(JSON.parse(product.setKitProductId || "{}")).filter(([rawKey, value]) => {
            const key = rawKey.replace(/^["'](.+)["']$/, '$1');
            const isSetOrKit = key.startsWith("KIT") || key.startsWith("SET");
            const searchIsSetOrKit = kitType !== null;

            if (
                (!searchIsSetOrKit && isSetOrKit) || // component or unique SKU —> return SET/KIT
                (searchIsSetOrKit &&
                    key !== product.sku &&
                    !key.startsWith(kitType.toUpperCase())) // SET/KIT SKU —> return component SKUs
            ) {
                return value;
            }

            return false;
        }).map(([, value]) => value);

        const hasSetKitProductIds = Boolean(
            productIds
            && isArray(productIds)
            && productIds.length > 0,
        );

        if (hasSetKitProductIds) {
            elsKitData = new Promise(async (resolve) => {
                let kitData = [];

                productIds.forEach((id) => {
                    kitData.push({ id })
                })

                if (!section) {
                    kitData = await productsHandler({
                        op: "getMultipleProducts",
                        productIds: JSON.stringify(productIds),
                        vehicle
                    },
                        { ...pageData, externalCall: false }
                    )
                }


                resolve(kitData);
            })
        }

        return elsKitData;
    }

    upsellProducts() {
        const { abCrossSell, product } = this.params;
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
            elsCrossSellData = new Promise((resolve) => {
                const crossSellData = [];

                product.upsellProductIds.forEach((id) => {
                    crossSellData.push({ id })
                })

                resolve(crossSellData);
            })
        }

        return elsCrossSellData;
    }

    setKitData() {
        const { product, section, vehicle, pageData } = this.params;
        let setKitData = null;

        const hasUpsellSetKitProductIds = Boolean(
            product.upsellSetKitProductIds
            && isArray(product.upsellSetKitProductIds)
            && product.upsellSetKitProductIds.length > 0,
        );

        if (hasUpsellSetKitProductIds) {
            setKitData = new Promise(async (resolve) => {
                let setKitData = [];

                product.upsellSetKitProductIds.forEach((id) => {
                    setKitData.push({ id })
                })

                if (!section) {
                    setKitData = await productsHandler({
                        op: "getMultipleProducts",
                        productIds: JSON.stringify(product.upsellSetKitProductIds),
                        vehicle
                    },
                        { ...pageData, externalCall: false }
                    )
                }

                resolve(setKitData);
            })
        }

        return setKitData;
    }

    recommendedProducts() {
        const { abSkuMapping, product } = this.params;
        let skuMappingData = null;

        const hasRecommendedProductIds = Boolean(
            product.recommendedProductId
            && isArray(product.recommendedProductId)
            && product.recommendedProductId.length > 0,
        );

        if (abSkuMapping === '1' && hasRecommendedProductIds) {
            skuMappingData = new Promise((resolve) => {
                const skuMapping = [];

                product.recommendedProductId.forEach((id) => {
                    skuMapping.push({ id })
                })

                resolve(skuMapping);
            })

        }

        return skuMappingData;
    }
}
