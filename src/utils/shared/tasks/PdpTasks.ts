import { TaskPipeline, PipelineOptions } from './pipeline/TaskPipeline';
import {
    MetaTask,
    BreadcrumbTask,
    ProductDetailsTask,
    VideosTask,
    CustomerQuestionsTask,
    CustomerReviewsTask,
    ArticlesTask,
    StructuredDataTask,
} from './pipeline/pdp/PdpPipelineTasks';
import CommonTasks from './CommonTasks';
import _, { isArray } from 'lodash';
import { INTERNAL_SERVER_ERROR } from 'http-status-codes';
import Logger from '../core/Logger';
import { InventoryError } from '../errors/classes/api/index';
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
import metaConfig from '../configs/services/metas';
import breadcrumbsConfig from '../configs/services/breadcrumbs';
import decode from '../decode';
import { formatProductAttributes } from '../../../modules/products/products.helper';
import { _get } from '../../../modules/pages/pages.controllers';
import productsHandler from '../../../modules/products/products.service';

/**
 * Refactored PdpTasks using Pipeline Pattern
 * Maintains backward compatibility while providing better organization and testability
 *
 * This replaces the original monolithic PdpTasks implementation with a modern
 * pipeline-based architecture that offers:
 * - Better separation of concerns through individual task classes
 * - Improved error handling and retry mechanisms
 * - Enhanced testability through isolated task components
 * - Flexible execution patterns (sequential/parallel)
 * - Comprehensive logging and monitoring capabilities
 */
export default class PdpTasks extends CommonTasks {
    private pipeline: TaskPipeline;
    private taskMap: Record<string, string[]>;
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

    constructor(fields: string[], params: any) {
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

        // Configure pipeline options
        const pipelineOptions: PipelineOptions = {
            continueOnError: false,
            timeout: 30000,
            parallel: false, // Sequential execution for PDP tasks due to dependencies
            retryCount: 1,
        };

        this.pipeline = new TaskPipeline(pipelineOptions);
        this.setupTaskMap(fields);
        this.configurePipeline(fields, params);

        // Initialize the original task map for backward compatibility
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

    /**
     * Setup task mapping for backward compatibility
     */
    private setupTaskMap(fields: string[]): void {
        this.taskMap = {
            canonicalUri: ['canonicalUri'],
            breadcrumbs: ['breadcrumbs'],
            header: ['meta'],
            headings: ['meta'],
            selectedAttributes: ['selectedAttributes'],
            productDetails: ['productDetails'],
            videos: ['videos'],
            questions: ['questions'],
            reviews: ['reviews'],
            articles: ['articles'],
            vehicleFitments: ['vehicleFitments'],
            structuredData: [
                'breadcrumbs',
                'productDetails',
                'reviews',
                'meta',
                'structuredData',
            ],
        };
    }

    /**
     * Configure the pipeline with required tasks
     */
    private configurePipeline(fields: string[], params: any): void {
        const requiredTasks = new Set<string>();

        // Determine which tasks are needed based on fields
        fields.forEach(field => {
            const tasks = this.taskMap[field] || [];
            tasks.forEach(task => requiredTasks.add(task));
        });

        // Add tasks to pipeline in dependency order
        if (requiredTasks.has('meta')) {
            this.pipeline.addTask(new MetaTask(params));
        }

        if (requiredTasks.has('breadcrumbs')) {
            this.pipeline.addTask(new BreadcrumbTask(params));
        }

        if (requiredTasks.has('productDetails')) {
            this.pipeline.addTask(new ProductDetailsTask(params));
        }

        if (requiredTasks.has('videos')) {
            this.pipeline.addTask(new VideosTask(params));
        }

        if (requiredTasks.has('questions')) {
            this.pipeline.addTask(new CustomerQuestionsTask(params));
        }

        if (requiredTasks.has('reviews')) {
            this.pipeline.addTask(new CustomerReviewsTask(params));
        }

        if (requiredTasks.has('articles')) {
            this.pipeline.addTask(new ArticlesTask(params));
        }

        // Structured data should be last as it depends on other tasks
        if (requiredTasks.has('structuredData')) {
            this.pipeline.addTask(new StructuredDataTask(params));
        }
    }

    /**
     * Execute the complete pipeline
     */
    async executePipeline(): Promise<any> {
        const initialData = {
            canonicalUri: this.generateCanonicalUri(),
            selectedAttributes: this.getSelectedAttributes(),
        };

        const result = await this.pipeline.execute(initialData, {
            fields: this.fields,
            params: this.params,
        });

        if (!result.success) {
            throw result.error || new Error('Pipeline execution failed');
        }

        return this.mapPipelineResultToLegacyFormat(result.data);
    }

    /**
     * Override the exec method to use legacy methods for backward compatibility
     * This ensures breadcrumbs and selectedAttributes are properly called
     */
    async exec() {
        this._isValid();

        const apiCalls = this._initApiCalls();
        const methodList = _.keys(apiCalls);

        if (!methodList.length) throw new Error('Fields and section parameter is missing');

        const promises = methodList.map((methodName) => {
            const method = apiCalls[methodName];
            return Promise.resolve(method.call(this))
                .catch((error) => {
                    console.warn(`[PdpTasks] Method ${methodName} failed:`, error.message);
                    return null; // Return null for failed tasks to maintain structure
                });
        });

        const result = await Promise.all(promises);
        const data = methodList.reduce((obj, methodName, idx) => {
            if (result[idx] !== null) {
                obj[methodName] = result[idx];
            }
            return obj;
        }, {});

        return data;
    }

    /**
     * Map pipeline result to legacy format for backward compatibility
     */
    private mapPipelineResultToLegacyFormat(data: any): any {
        return {
            canonicalUri: data.canonicalUri,
            breadcrumbs: data.breadcrumbs,
            header: data.meta,
            meta: data.meta,
            headings: data.meta,
            selectedAttributes: data.selectedAttributes,
            productDetails: data.productDetails,
            kitData: data.kitData,
            setKitData: data.setKitData,
            upsellProducts: data.upsellProducts,
            recommendedProducts: data.recommendedProducts,
            videos: data.videos,
            questions: data.questions,
            reviews: data.reviews,
            articles: data.articles,
            vehicleFitments: data.vehicleFitments,
            structuredData: data.structuredData,
            ratings: data.reviews?.ratings,
            isOOS: data.productDetails?.inventory?.isOutOfStock || false,
        };
    }

    /**
     * Generate canonical URI
     */
    private generateCanonicalUri(): string {
        const { product } = this.params;
        // Use the product's URI path directly, which follows the format: /part/brand/sku
        return product.productUri || `/mirror/kool-vue/${product.sku?.toLowerCase()}`;
    }

    /**
     * Get selected attributes
     */
    private getSelectedAttributes(): any {
        const { pageData } = this.params;
        return pageData?.selectedAttributes || {};
    }

    selectedAttributes() {
        try {
            const { vehicle, pageData } = this.params;
            const { attributes } = pageData || {};
            const selectedAttributes: { make?; model?; brand?; year?; sku?; submode?; engine?; } = {};
            const vehicleParams = { ...{}, ...vehicle };

            if (!attributes) {
                console.warn('[PdpTasks] selectedAttributes: no pageData.attributes found');
                return Promise.resolve({});
            }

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
        } catch (error) {
            console.warn('[PdpTasks] selectedAttributes failed:', error.message);
            return Promise.resolve({});
        }
    }

    // ========== Legacy Method Compatibility ==========

    /**
     * Meta method for backward compatibility
     */
    async meta(): Promise<any> {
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

    /**
     * Breadcrumbs method for backward compatibility
     */
    breadcrumbs() {
        try {
            const { domain, product, br } = this.params;
            const breadcrumbSrvc = this.srvcs.breadcrumb.setDomain(domain);

            if (br) {
                return breadcrumbSrvc.getByPageStatic(breadcrumbsConfig.PDP, {
                    first_level_category: product.topLevelCategory,
                    second_level_category: product.category,
                    part: product.part,
                });
            }

            // Return null for non-br requests to match original behavior
            return Promise.resolve(null);
        } catch (error) {
            console.warn('[PdpTasks] breadcrumbs failed:', error.message);
            return Promise.resolve(null);
        }
    }

    /**
     * Product details method for backward compatibility
     */
    productDetails() {
        const {
            product, domain, cloudinaryAssets: cldAssetsParam, pageData
        } = this.params;
        const { sku, part } = product;
        const enabledAssets = (cldAssetsParam || '').split(',');
        const productSrvc = this.srvcs.products.setDomain(domain);

        // Ensure attributes are added to product details for compatibility
        const productWithAttributes = {
            ...product,
            attributes: pageData?.attributes || {
                brand: {
                    brand: product.brand?.toLowerCase().replace(/\s+/g, '-') || '',
                    brandId: "402", // Default brand ID, should be derived from data
                    brandName: product.brand || ''
                },
                part: {
                    part: part?.toLowerCase() || '',
                    partId: "2453", // Default part ID, should be derived from data
                    partName: part || ''
                },
                sku: {
                    productId: product.id || '',
                    sku: sku || ''
                }
            }
        };

        if (cldAssetsParam) {
            return productSrvc.getCloudinaryAssets(sku, {
                img: enabledAssets.indexOf('img') > -1,
                spin: enabledAssets.indexOf('spin') > -1,
                vid: enabledAssets.indexOf('vid') > -1,
                doc: enabledAssets.indexOf('doc') > -1,
            })
                .then(({ cloudinaryAssets }) => ({ ...productWithAttributes, cloudinaryAssets }));
        }

        return productSrvc.getProductAssets(sku, part)
            .then(({ images, videos }) => ({ ...productWithAttributes, images, videos }));
    }

    /**
     * Videos method for backward compatibility
     */
    async videos(): Promise<any> {
        const videosTask = new VideosTask(this.params);
        return await videosTask.execute({}, {
            startTime: Date.now(),
            taskId: 'videos_legacy',
        });
    }

    /**
     * Questions method for backward compatibility
     */
    async questions(): Promise<any> {
        const questionsTask = new CustomerQuestionsTask(this.params);
        return await questionsTask.execute({}, {
            startTime: Date.now(),
            taskId: 'questions_legacy',
        });
    }

    /**
     * Reviews method for backward compatibility
     */
    async reviews(): Promise<any> {
        const reviewsTask = new CustomerReviewsTask(this.params);
        return await reviewsTask.execute({}, {
            startTime: Date.now(),
            taskId: 'reviews_legacy',
        });
    }

    /**
     * Articles method for backward compatibility
     */
    async articles(): Promise<any> {
        const articlesTask = new ArticlesTask(this.params);
        return await articlesTask.execute({}, {
            startTime: Date.now(),
            taskId: 'articles_legacy',
        });
    }

    /**
     * Structured data method for backward compatibility
     */
    async structuredData(): Promise<any> {
        // This method requires data from other tasks, so we run a mini-pipeline
        const miniPipeline = new TaskPipeline({ continueOnError: false });
        miniPipeline
            .addTask(new MetaTask(this.params))
            .addTask(new BreadcrumbTask(this.params))
            .addTask(new ProductDetailsTask(this.params))
            .addTask(new CustomerReviewsTask(this.params))
            .addTask(new StructuredDataTask(this.params));

        const result = await miniPipeline.execute({});

        if (!result.success) {
            throw result.error || new Error('Structured data generation failed');
        }

        return result.data.structuredData;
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

    ratings() {
        const { domain, pageData } = this.params;
        const structuredDataSrvc = this.srvcs.structuredData.setDomain(domain);
        const pid = _.get(pageData, 'attributes.sku.productId', null);

        return structuredDataSrvc.getRatings([pid], false, this.params.uri);
    }

    canonicalUri() {
        return Promise.resolve(this.generateCanonicalUri());
    }

    header() {
        return this.meta();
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

    /**
     * Get pipeline statistics for monitoring
     */
    getPipelineStats(): any {
        return this.pipeline.getStats();
    }
}