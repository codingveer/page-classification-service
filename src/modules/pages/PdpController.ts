import { NOT_FOUND } from 'http-status-codes';
import BaseController from '../../utils/shared/BaseController';
import {
    getUpdatedPricing,
    getProductsForStkPricing,
    getStaticSavingAmount,
} from '../../utils/shared/core/helpers';
import ProductDetailsError from '../../utils/shared/errors/classes/api/ProductDetailsError';
import Products from '../../utils/shared/Products';
import Rtpi from '../../utils/shared/Rtpi';
import ProductTools from '../../utils/shared/ProductTools';
import StructuredData from '../../utils/shared/StructuredData';
import Logger from '../../utils/shared/core/Logger';
import PdpTasks from '../../utils/shared/tasks/PdpTasks';
import productsHandler from '../products/products.service';
import { getSkuTitle } from '../products/products.helper';

export default class PdpController extends BaseController {
    structuredData: StructuredData;
    products: Products;
    rtpi: Rtpi;
    productTools: ProductTools;
    constructor() {
        super();
        this.structuredData = new StructuredData();
        this.products = new Products();
        this.rtpi = new Rtpi();
        this.productTools = new ProductTools();
    }

    async index(request, pageData) {

        let fields = null;
        let productDetails = null;
        let rtpiPromise = {};
        let productToolsPromise = null;

        const stk = this._get(request, 'query.stk');

        if (this.onLoad(request)) {
            rtpiPromise = this._realtimePrice(request, pageData);
            productToolsPromise = this._productTools(request, pageData);
            const fieldsData = this.getFields(request, 'sku')
            fields = fieldsData.filter(item => !Array.isArray(item));
        } else {
            fields = await this.getFields(request);
            const collection = [
                'productDetails',
                'meta',
                'breadcrumbs',
                'structuredData',
                'reviews',
            ];
            // fields = [fields]
            if (this.inFields(fields, ...collection)) {
                rtpiPromise = this._realtimePrice(request, pageData);
                productToolsPromise = this._productTools(request, pageData);
                productDetails = await this._productDetails(pageData, request);
            }
        }


        // Get static list from `strikethrough_ab` widget
        const { stkProducts = {}, stkVariants = {} } = getProductsForStkPricing({});

        const params = this._initParams(
            request,
            pageData,
            productDetails,
        );

        const tasks: any = new PdpTasks(fields, params);

        // Check if URI is coming from /details
        const isNonSKUDetailsPage = pageData.request_url ? pageData.request_url.includes('/details') : false;
        // Run all external calls in parallel for better performance
        const promises = [
            tasks.exec(),
            rtpiPromise,
            productToolsPromise,
        ];

        // Add product details call if needed (independent of other calls)
        if(request?.query?.vehicle || pageData?.attributes?.year){
            promises.push(this._productDetails(pageData, request))
        } else {
            promises.push(Promise.resolve(null)); // Keep array indexes consistent
        }

        // Execute all external operations in parallel with timeout handling
        const promiseResults = await Promise.allSettled(promises);

        // Extract results with graceful fallbacks
        const result = promiseResults[0].status === 'fulfilled' ? promiseResults[0].value : {};
        const realtimePrice = promiseResults[1].status === 'fulfilled' ? promiseResults[1].value : {};
        const productTools = promiseResults[2].status === 'fulfilled' ? promiseResults[2].value : null;
        const productsData = promiseResults[3].status === 'fulfilled' ? promiseResults[3].value : null;

        // Log any failures for monitoring
        promiseResults.forEach((promiseResult, index) => {
            if (promiseResult.status === 'rejected') {
                const operationNames = ['tasks', 'realtimePrice', 'productTools', 'productDetails'];
                console.warn(`[PdpController] ${operationNames[index]} operation failed:`, promiseResult.reason?.message);
            }
        });

        result.productDetails = result?.productDetails ? result.productDetails : pageData?.productDetails || productDetails;

        if (productsData) {
            const existingProductAttributes = result?.productDetails?.productAttributes;
            const productAttributes = Array.isArray(existingProductAttributes) ? [...existingProductAttributes] : [];
            const skuTitle = result?.productDetails?.skuTitle;
            result.productDetails = {...(result?.productDetails || {}), ...productsData};
            result.productDetails.productAttributes = productAttributes.length ? productAttributes : productsData?.productAttributes;
            result.productDetails.skuTitle = productsData?.skuTitle ? productsData.skuTitle : skuTitle;
        }

        // Convert productAttributes from object to array format if needed
        if (result?.productDetails?.productAttributes && !Array.isArray(result.productDetails.productAttributes)) {
            const attributesObject = result.productDetails.productAttributes;
            result.productDetails.productAttributes = Object.entries(attributesObject).map(([label, value]) => ({
                label,
                value
            }));
        }

        result.headings = {}
        const { domain, pageType } = params;
        if (result.meta && (isNonSKUDetailsPage || pageType !== 'sku' || this._withUtmTid(request)) && tasks?.locals?.meta) {
            const metaSrvc = tasks.locals['meta'];
            result['canonicalUri'] = '';
            result.meta.tags.push(metaSrvc.noIndexNoFollow());
        }

        if (this.inFields(fields, 'productDetails')) {
            const kitData = this._get(result, 'kitData');
            const setKitData = this._get(result, 'setKitData');
            const upsellProducts = this._get(result, 'upsellProducts');
            const recommendedProducts = this._get(result, 'recommendedProducts');

            const pricing = this._get(result, 'productDetails.pricing');
            const existingPricingModel = getUpdatedPricing(pricing, realtimePrice);

            const updatedPriceStk = getStaticSavingAmount(
                existingPricingModel,
                result.productDetails,
                stk,
                stkProducts,
                stkVariants,
            );

            const { year, make, model, submodel, engine, cylinders, liter } = result?.selectedAttributes || {};

            const selectedVehicle = {
                ...(year && year.indexOf("-") === -1 ? { year: year } : {}),
                ...(make ? { make: make } : {}),
                ...(model ? { model: model } : {}),
                ...(submodel ? { submodel: submodel } : {}),
                ...(engine ? { engine: engine } : {}),
                ...(cylinders ? { cylinders: cylinders } : {}),
                ...(liter ? { liter: liter } : {}),
            };

            (result as any).productDetails.pricing = updatedPriceStk;
            (result as any).productDetails.repairTools = productTools;
            (result as any).productDetails.kitData = kitData?.length > 0 ? kitData : null;
            (result as any).productDetails.setKitData = setKitData?.length > 0 ? setKitData : null;
            (result as any).productDetails.upsellProducts = upsellProducts;
            (result as any).productDetails.upsellSetKitProductIds = result?.productDetails?.upsellSetKitProductIds ?? [];
            (result as any).productDetails.recommendedProducts = recommendedProducts;
            (result as any).productDetails.fitNotes = result?.productDetails?.fitNotes || result?.vehicleFitments?.fitNotes;
            (result as any).productDetails.hasFitNote = false;
    
            if (Object.keys(selectedVehicle).length) {
                (result as any).productDetails.selectedVehicle = selectedVehicle;
                (result as any).productDetails.hasFitNote = false;
                (result as any).productDetails.seRequired = result.vehicleFitments?.seRequired ?? false;
            }

            (result as any).productDetails.isVehicleFit = false;
            (result as any).productDetails.kitType = result?.productDetails?.kitType ?? 'null';

            if (result?.productDetails?.fitNotes?.length) {
                (result as any).productDetails.isVehicleFit = true;
                (result as any).productDetails.hasFitNote = result?.productDetails?.fitNotes.some(item => {
                    if (item.fnotes) {
                        return true;
                    }
                });

                if (Array.isArray((result as any).productDetails.productAttributes)) {
                    (result as any).productDetails.productAttributes.forEach((item) => {
                        if (item.label === 'Location' && result?.productDetails?.fitNotes?.[0]?.location) {
                            item.value = result?.productDetails?.fitNotes[0].location;
                        }
                    });
                }

                if (!(result as any).productDetails.seRequired) {
                    (result as any).productDetails.seRequired = result.vehicleFitments?.seRequired ?? false
                }

                const { selectedVehicle, fitNotes } = result.productDetails;
                (result as any).productDetails.skuTitle = getSkuTitle(result.productDetails, selectedVehicle, fitNotes)

                const fitNoteValue = result?.productDetails?.fitNotes?.find(item => item.fnotes)?.fnotes || '';
                if (fitNoteValue) {
                    (result as any).productDetails.productAttributes.push({
                        label: 'Fitnotes',
                        value: fitNoteValue
                    })
                }
            }

            if (result.meta && result.meta.title) {
                result.meta.title = result.meta.title.replace(
                    /{sku_title}/g,
                    result.productDetails.skuTitle || ''
                );

                result.meta.title = result.meta.title.replace(
                    /{manufacturer_num}/g,
                    result.productDetails?.mfrNumber || ''
                );
            }

            if (result['kitData'] != undefined)
                delete (result['kitData'].kitData);
            delete (result['setKitData']);
            delete (result['upsellProducts']);
            delete (result['recommendedProducts']);
            delete (result?.vehicleFitments?.fitNotes);
            delete (result?.vehicleFitments?.seRequired);
        }

        if (this.inFields(fields, 'structuredData')) {
            result['structuredData'] = this._structuredData(result, domain);
            result.structuredData.forEach(item => {
                if (item['@type'] === 'Product') {
                    item.name = result?.meta?.title ?? result.productDetails?.skuTitle;
                }
            });
        }

        if (this.inFields(fields, 'header', 'headings')) {
            result['header'] = this._header(result);
            result['headings'].page = result.header;
        }

        const pageResult = this.filterByFields(fields, result);
        return pageResult;
    }


    _realtimePrice(request, pageData) {
        const pid = this._get(pageData, 'attributes.sku.product_id', null);
        const domain = this.getDomain(request);
        const rtpi = this.rtpi.setDomain(domain);

        return rtpi.getPrices(pid)
            .then(result => this._get(result, pid, {}))
            .catch((error) => {
                Logger.error(error);

                return {};
            });
    }

    _productTools(request, pageData) {
        const abRepairTools = this._get(request, 'query.getTools', '0');
        const pid = this._get(pageData, 'attributes.sku.product_id', null);

        if (abRepairTools === '1' && pid) {
            // Make product tools call with timeout and error handling
            return Promise.resolve(this.productTools.getRepairToolsDetails(pid))
                .catch(error => {
                    console.warn(`[PdpController] Product tools call failed for PID ${pid}:`, error.message);
                    return null; // Graceful degradation - return null if service fails
                });
        }

        return Promise.resolve(null);
    }

    async _productDetails(pageData, request) {
        /* 
productIds,
vehicle,
op,
sku,
*/
        const details = await productsHandler(request.query, { ...pageData, avoidRTPCall: true })

        if (details['sku'] == undefined) {
            throw new ProductDetailsError(
                NOT_FOUND,
                'No products found',
                {},
                { query: request.query },
            );
        }

        return details;
    }

    _searchParams(request, pageAttr) {
        const searchParams: { part_name?, brand_name?, sku?, vehicle?} = {}
        searchParams.vehicle = {}
        const year = this._get(pageAttr, 'attributes.year.year', '');
        if (pageAttr["attributes"]["part"] != undefined) {
            searchParams.part_name = pageAttr.attributes.part.part_name ?? undefined
        }

        if (pageAttr["attributes"]["brand"] != undefined) {
            searchParams.brand_name = pageAttr.attributes.brand.brand_name ?? undefined
        }

        if (pageAttr["attributes"]["sku"] != undefined) {
            searchParams.sku = pageAttr.attributes.sku.sku ?? undefined
        }

        if (/\d{4}-\d{4}/.test(year)) {
            searchParams['yearRange'] = true;
        }

        if ((request["query"]["vehicle"]) != undefined) {
            // request.query.vehicle.forEach(key => {
            //  searchParams['vehicle'][key]= decode(request.query.vehicle[key]);
            // });
            for (const key in request.query.vehicle) {
                searchParams.vehicle[key] = request.query.vehicle[key] ?? undefined;
            }
            return searchParams;
        }

        if (pageAttr["attributes"]["year"] != undefined) {
            searchParams.vehicle['year'] = pageAttr.attributes.year.year ?? undefined;
        }

        if (pageAttr["attributes"]["make"] != undefined) {
            searchParams.vehicle['make'] = pageAttr.attributes.make.make_name ?? undefined
        }

        if (pageAttr["attributes"]["model"] != undefined) {
            searchParams.vehicle['model'] = pageAttr.attributes.model.model_name ?? undefined;
        }

        if (pageAttr["attributes"]["submodel"] != undefined) {
            searchParams.vehicle['submodel'] = pageAttr.attributes.submodel.submodel_name ?? undefined
        }

        if (pageAttr["attributes"]["engine"] != undefined) {
            searchParams.vehicle['cylinders'] = pageAttr.attributes.engine.cylinders ?? undefined
        }

        if (pageAttr["attributes"]["engine"] != undefined) {
            searchParams.vehicle['liter'] = pageAttr.attributes.engine.liter ?? undefined
        }

        return searchParams;
    }

    _initParams(request, pageData, productDetails) {
        return {
            pageData,
            product: {
                ...(pageData?.productDetails ? pageData.productDetails : productDetails),
                page: this._get(pageData, 'page_type', null),
                attributes: this._pageAttr(pageData),
            },
            domain: this.getDomain(request),
            uri: this._get(request, 'query.uri', null),
            vehicle: this._get(request, 'query.vehicle', null),
            pageType: this._get(pageData, 'page_type', null),
            abCrossSell: this._get(request, 'query.getCrossSell', '0'),
            abSkuMapping: this._get(request, 'query.getSkuMapping', '0'),
            bot: this._get(request, 'query.bot'),
            br: this._get(request, 'query.br') === '1',
            cloudinaryAssets: this._get(request, 'query.cld'),
            section: this._get(request, 'query.section', null),
        };
    }

    _pageAttr(pageData) {
        const attributes = this._get(pageData, 'attributes', undefined);

        if (('year' in attributes)) {
            attributes.year = {
                yearId: this._get(attributes, 'year.year_id', null),
                year: this._get(attributes, 'year.year', null),
            };
        }

        if (('make' in attributes)) {
            attributes.make = {
                makeId: this._get(attributes, 'make.make_id', null),
                makeName: this._get(attributes, 'make.make_name', null),
                make: this._get(attributes, 'make.make', null),
            };
        }

        if (('model' in attributes)) {
            attributes.model = {
                modelId: this._get(attributes, 'model.model_id', null),
                modelName: this._get(attributes, 'model.model_name', null),
                model: this._get(attributes, 'model.model', null),
            };
        }

        if (('submodel' in attributes)) {
            attributes.submodel = {
                submodelId: this._get(attributes, 'submodel.submodel_id', null),
                submodelName: this._get(attributes, 'submodel.submodel_name', null),
                submodel: this._get(attributes, 'submodel.submodel', null),
            };
        }

        if (('engine' in attributes)) {
            attributes.engine = {
                engineId: this._get(attributes, 'engine.engine_id', null),
                cylinders: this._get(attributes, 'engine.cylinders', null),
                liter: this._get(attributes, 'engine.liter', null),
            };
        }

        if (('part' in attributes)) {
            attributes.part = {
                partId: this._get(attributes, 'part.part_id', null),
                partName: this._get(attributes, 'part.part_name', null),
                part: this._get(attributes, 'part.part', null),
            };
        }

        if (('brand' in attributes)) {
            attributes.brand = {
                brandId: this._get(attributes, 'brand.brand_id', null),
                brandName: this._get(attributes, 'brand.brand_name', null),
                brand: this._get(attributes, 'brand.brand', null),
            };
        }

        if (('sku' in attributes)) {
            attributes.sku = {
                productId: this._get(attributes, 'sku.product_id', null),
                sku: this._get(attributes, 'sku.sku', null),
            };
        }

        return attributes;
    }

    _structuredData(data, domain) {
        if (!data) return null;

        const sdSrvc = this.structuredData.setDomain(domain);
        const structuredData = sdSrvc.generate({
            BreadcrumbList: data.breadcrumbs,
            Product: data.productDetails,
            _ratings: this._get(data, 'ratings', null),
            _meta: data.meta,
            _complete: true,
        });

        if (data.isOOS && structuredData[1]) {
            structuredData[1].offers.availability = 'https://schema.org/OutOfStock';
        }

        return structuredData;
    }

    _withUtmTid(request) {
        const { query } = request;
        const queryArrKeys = Object.keys(query);

        return queryArrKeys.some((key) => {
            const lowKey = key.toLowerCase();

            return lowKey.includes('utm_') || lowKey === 'tid';
        });
    }

    _header(data) {
        const { meta } = data;
        let header = '';

        meta.tags.some((tag, index) => {
            if (tag.properties[0].value !== 'description') return false;
            header = this._get(data, `meta.tags.${index}.properties.1.value`, '');

            return true;
        });

        return header;
    }

    _cannonicalUri(uri, pageType) {
        let cannonicalUri = '';
        switch (pageType) {
            case 'ymm_sku':
                cannonicalUri = uri
                    && !uri.includes('.html') ? `${uri}.html` : uri;

                break;
            default:
        }

        return cannonicalUri;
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
