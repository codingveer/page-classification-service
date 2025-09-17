import { QueryType } from "./products.type";
import { formatProductAttributes, formatProductUri, getConditionsForFitments, getFormattedProducts, getImageUrl, getProductPricing, getSeRequiredAttributes, getSetKitProductIds, getSkuTitle, getTools, getVehicleDetails, toSnakeCaseString, updateProductsRealtimePricing } from "./products.helper";
import { getFitmentModel, getProductModel } from "../../database/models";
import { getRealTimePricing, prepareIds } from "../../utils/shared/realTimePricing";
import { getStaticSavingAmount, getUpdatedPricing } from "../../utils/shared/core/helpers";
import stkProducts from "../../utils/helpers/stkProducts";
import stkVariants from "../../utils/helpers/stkVariants";
import { productConstants } from "../../utils/data/product-constants";
import { generateHighlightsCacheKey } from "../highlights/highlights.helper";
import { getCache } from "../../utils/helpers/redis/redis.service";
import Logger from "../../utils/shared/core/Logger";

const productsHandler = async (query: QueryType, pageData?: any) => {
    const startTime = performance.now();
    const shouldLog = process.env.isBot !== "true";
    try {
        let productIds = query?.productIds ? JSON.parse(query.productIds) : null
        const urlVehicle = {
            make: pageData?.attributes?.make?.makeName ?? pageData?.attributes?.make?.make_name,
            model: pageData?.attributes?.model?.modelName ?? pageData?.attributes?.model?.model_name,
            year: pageData?.attributes?.year?.year,
            submodel: pageData?.attributes?.submodel?.submodelName || pageData?.attributes?.submodel?.submodel_name,
            cylinders: pageData?.attributes?.engine?.cylinders,
            liter: pageData?.attributes?.engine?.liter,
        }
        const vehicle = getVehicleDetails(query?.vehicle, urlVehicle)

        if (query?.op === "getMultipleProducts" && productIds) {
            const Products = getProductModel();
            const VehicleFitments = getFitmentModel();
            let productDetails;
            const promises = [];
            try {
                // Optimized product query with projection and timeout
                promises.push(Products.find({
                    'p_id': { $in: productIds },
                })
                    .maxTimeMS(800)
                    .limit(100) // Prevent unbounded results
                    .lean()
                    .exec());

                if (vehicle && productIds.length > 0) {
                    // Batch fitment queries instead of individual ones for better performance
                    promises.push(VehicleFitments.aggregate([
                        { $match: { _id: { $in: productIds.map(id => +id) } } },
                        {
                            $project: {
                                _id: 1,
                                sku: 1,
                                fnote: 1,
                                titles: 1,
                                fitments: {
                                    $filter: {
                                        input: "$fitments",
                                        as: "fitment",
                                        cond: { $and: getConditionsForFitments(vehicle) }
                                    }
                                }
                            }
                        }
                    ], { maxTimeMS: 1000 }));
                }

                const [products, batchedFitments] = await Promise.all(promises);
                productDetails = products;

                productDetails = productDetails.filter((product, idx) => {
                    if (query?.part && (query.part.trim() !== product?.part?.trim())) {
                        return false;
                    }

                    return true
                })

                if (batchedFitments && batchedFitments.length > 0) {
                    // Create a map for faster lookups
                    const fitmentMap = new Map();
                    batchedFitments.forEach(fitment => {
                        fitmentMap.set(fitment.sku, fitment);
                    });

                    // Filter and enhance products with fitment data
                    if (query?.part || (query?.filterByVehicle === "true")) {
                        productDetails = productDetails.filter(product => {
                            if (+product.universal) {
                                return true;
                            }

                            const fitmentData = fitmentMap.get(product.sku);
                            return fitmentData && Array.isArray(fitmentData.fitments) && fitmentData.fitments.length > 0;
                        });
                    }

                    productDetails = productDetails.map(product => {
                        if (+product.universal) {
                            return product;
                        }

                        product.seRequired = false;
                        const fitmentData = fitmentMap.get(product.sku);

                        if (fitmentData && fitmentData.fitments) {
                            const notes = fitmentData.fitments.map(({ year, make, model, submodel_name, engine_text, fnotes, location, vehicle_title }) => {
                                getSeRequiredAttributes(fitmentData.fitments, product, vehicle, submodel_name, engine_text);

                                return {
                                    year: year.toString(),
                                    make,
                                    model,
                                    submodel: submodel_name !== "*" ? submodel_name : "All Submodels",
                                    engine: engine_text !== "*" ? engine_text : "All Engines",
                                    fnotes: fitmentData.fnote[fnotes],
                                    location,
                                    vehicleTitle: fitmentData.titles[vehicle_title],
                                };
                            });

                            return {
                                ...product,
                                fitNotes: notes,
                            };
                        }

                        return product;
                    });
                }
                productIds = productDetails?.map(product => product?.p_id?.toString());
            } catch (dbErr) {
                Logger.error(`[${new Date().toISOString()}] DB Error (getMultipleProducts):`, dbErr);
                if (dbErr.name === 'MongoNetworkError' || dbErr.message?.includes('ECONNREFUSED')) {
                    const logData = {
                        code: dbErr.code,
                        name: dbErr.name,
                        message: dbErr.message,
                        stack: dbErr.stack,
                    };
                    Logger.error(`[${new Date().toISOString()}] Database connection error details: ${JSON.stringify(logData)}`);
                }
                throw dbErr;
            }

            // const idsString = prepareIds(productIds)s
            let realtimePricings;
            // try {
            //     realtimePricings = await getRealTimePricing(idsString);
            // } catch (rtErr) {
            //     console.error(`[${new Date().toISOString()}] RealTime Pricing Error:`, rtErr);
            // }

            if (productDetails?.length) {
                let formattedProducts = getFormattedProducts(productDetails, vehicle, pageData);

                // if (realtimePricings) {
                formattedProducts = updateProductsRealtimePricing(formattedProducts, realtimePricings, query, pageData)
                // }
                const responseTime = performance.now() - startTime;
                if (shouldLog) Logger.info(`[${new Date().toISOString()}] Success: getMultipleProducts | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 200`);
                return formattedProducts
            }

            const responseTime = performance.now() - startTime;
            Logger.warn(`[${new Date().toISOString()}] No products found | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 404`);
            return []
        }

        const sku = query?.sku || pageData?.attributes?.sku?.sku

        const Products = getProductModel();
        const highlightsKey = generateHighlightsCacheKey(`${sku}`);
        const getHighlightsDataPromise = getCache(highlightsKey);
        const promises = [null];
        if (process.env.REDIS_HOST) {
            promises[0] = getHighlightsDataPromise
        }
        promises.push(
            Products.findOne({
                'sku': String(sku).toUpperCase(),
            })
                .maxTimeMS(600) // Increased timeout for better reliability
                .lean()
                .exec()
        )


        if ((query?.section === "above" || query?.op === "getProductDetails") && vehicle) {
            const VehicleFitments = getFitmentModel();

            promises.push(
                VehicleFitments.aggregate([
                    {
                        $match: { sku: String(sku).toUpperCase() }
                    },
                    {
                        $project: {
                            _id: 0,
                            sku: 1,
                            fnote: 1,
                            titles: 1,
                            fitments: {
                                $filter: {
                                    input: "$fitments",
                                    as: "fitment",
                                    cond: {
                                        $and: getConditionsForFitments(vehicle)
                                    }
                                }
                            }
                        }
                    }
                ], { maxTimeMS: 700 }) // Increased timeout for better reliability
            )
        }
        let productDetails, productFitment, highlightsData;
        try {
            // Execute queries with individual error handling for non-critical failures
            const promiseResults = await Promise.allSettled(promises);

            highlightsData = promiseResults[0]?.status === 'fulfilled' ? promiseResults[0].value : null;
            if (promiseResults[0]?.status === 'rejected') {
                Logger.warn(`[${new Date().toISOString()}] Highlights cache miss (non-critical):`, promiseResults[0].reason?.message);
            }

            productDetails = promiseResults[1]?.status === 'fulfilled' ? promiseResults[1].value : null;
            if (promiseResults[1]?.status === 'rejected') {
                Logger.error(`[${new Date().toISOString()}] Product query failed:`, promiseResults[1].reason?.message);
                throw new Error('Product data retrieval failed');
            }

            productFitment = promiseResults[2]?.status === 'fulfilled' ? promiseResults[2].value : [{ fitments: [] }];
            if (promiseResults[2]?.status === 'rejected') {
                Logger.warn(`[${new Date().toISOString()}] Fitment query failed (non-critical):`, promiseResults[2].reason?.message);
                productFitment = [{ fitments: [] }]; // Default fallback
            }
        } catch (dbErr) {
            Logger.error(`[${new Date().toISOString()}] DB Error (findOne/aggregate):`, dbErr);
            if (dbErr.name === 'MongoNetworkError' || dbErr.message?.includes('ECONNREFUSED')) {
                const logData = {
                    code: dbErr.code,
                    name: dbErr.name,
                    message: dbErr.message,
                    stack: dbErr.stack,
                };
                Logger.error(`[${new Date().toISOString()}] Database connection error details: ${JSON.stringify(logData)}`);
            }
            throw dbErr;
        }

        const fitNotes = productFitment[0]?.fitments?.map(({ year, make, model, submodel_name, engine_text, fnotes, location, vehicle_title }) => {

            getSeRequiredAttributes(productFitment[0].fitments, productDetails, vehicle, submodel_name, engine_text);

            return ({
                year: year.toString(),
                make,
                model,
                submodel: submodel_name !== "*" ? submodel_name : "All Submodels",
                engine: engine_text !== "*" ? engine_text : "All Engines",
                fnotes: productFitment[0].fnote[fnotes],
                location,
                vehicleTitle: productFitment[0].titles[vehicle_title]
            })
        })

        if (!productDetails) {
            const responseTime = performance.now() - startTime;
            Logger.error(`[${new Date().toISOString()}] No Product was found | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 404`);
            return []
        }

        const brand = productDetails.brand
        const part = productDetails.part

        const productUri = formatProductUri(
            brand,
            part,
            sku
        )
        const productImageUrl = getImageUrl(sku);
        const pricing = getProductPricing(productDetails);
        let realtimePrice = [];
        if (pageData && !pageData?.avoidRTPCall) {
            try {
                realtimePrice = await getRealTimePricing(productDetails.p_id);
            } catch (rtErr) {
                Logger.error(`[${new Date().toISOString()}] RealTime Pricing Error (single):`, rtErr);
            }
        }

        const existingPricingModel = getUpdatedPricing(pricing, realtimePrice);

        let updatedPriceStk = getStaticSavingAmount(
            existingPricingModel,
            productDetails,
            query?.stk,
            stkProducts,
            stkVariants,
        );

        if (!pageData?.externalCall) {
            updatedPriceStk = toSnakeCaseString(updatedPriceStk);
        }

        const skuTitle = getSkuTitle(productDetails, vehicle, fitNotes);

        const setKitProductIds = getSetKitProductIds(productDetails);
        const tools = getTools(productDetails?.tools);
        let productAttributes;

        if (!pageData?.externalCall) {
            productAttributes = formatProductAttributes({
                attr: JSON.parse(productDetails?.attr || "{}"),
                Location: productDetails.Location,
                part: productDetails.part,
                brand: productDetails.brand,
                fitnote: [],
                allFnotes: []
            }, true);
        }

        productDetails.isVehicleFit = false;
        productDetails.hasFitNote = false;
        const strpartnames = String(process.env.PRODUCTS_OPTIONS_PARTS_NAME);
        const partnames = strpartnames.replace(/_/g, ' ');
        const parts = partnames.split(',');
        const productOptionsEnabled = parts.indexOf(productDetails.part) >= 0;

        if (productDetails?.fitNotes?.length) {
            productDetails.isVehicleFit = true;
            productDetails.hasFitNote = productDetails.fitNotes.some(item => {
                if (item.fnotes) {
                    return true;
                }
            })

        }

        const response = {
            seRequired: false,
            ...productDetails,
            highlights: highlightsData ? highlightsData : [],
            productOptionsEnabled,
            productUri,
            publishChannelId: (productDetails.publishChannelId ?? 0).toString(),
            isKit: +productDetails.isKit,
            productImageUrl,
            pricing: updatedPriceStk,
            skuTitle,
            id: productDetails.p_id,
            setKitProductIds,
            kitType: !pageData?.externalCall ? productDetails.kitType : String(productDetails.kitType),
            isUniversal: !!+productDetails.universal,
            ...(vehicle ? { selectedVehicle: vehicle } : {}),
            upsellProductIds: productDetails.upsell_productid ? productDetails.upsell_productid : !pageData?.externalCall ? null : [],
            upsellSetKitProductIds: productDetails.upsellSetKitProductIds ? productDetails.upsellSetKitProductIds : !pageData?.externalCall ? null : [],
            componentSkuQuantity: productDetails?.componentSkuQuantity ? JSON.parse(productDetails.componentSkuQuantity) : {},
            ...(fitNotes?.length ? { fitNotes } : !pageData?.externalCall ? {} : { fitNotes: [] }),
            topLevelCategory: productDetails?.topLevelCategory[0] || '',
            ...(fitNotes?.length ? { isVehicleFit: true } : { isVehicleFit: false }),
            tools,
            ...(productAttributes ? { productAttributes } : {}),
            merchPart: productDetails.merch_part ? productDetails.merch_part : [],
            ...productConstants
        }

        const responseTime = performance.now() - startTime;
        if (shouldLog) Logger.info(`[${new Date().toISOString()}] Success: getProduct | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 200`);
        return response

    } catch (err) {
        const responseTime = performance.now() - startTime;
        Logger.error(`[${new Date().toISOString()}] 500 Error | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 500`);
        Logger.error(`[${new Date().toISOString()}] Error Message:`, err?.message);
        Logger.error(`[${new Date().toISOString()}] Error Stack:`, err?.stack);

        if (err.name === 'MongoNetworkError' || err.message?.includes('ECONNREFUSED')) {
            const logData = {
                code: err.code,
                name: err.name,
                message: err.message,
                stack: err.stack,
            };
            Logger.error(`[${new Date().toISOString()}] Database connection error details: ${JSON.stringify(logData)}`);
        }

        throw err;
    }
}

export default productsHandler;