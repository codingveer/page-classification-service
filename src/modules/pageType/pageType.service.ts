import { QueryType } from "./pageType.type";
import patternPriority from "./pattern.priority";
import { getProductModel, getPageTypeModel } from "../../database/models/index";
import { decodeForPageType } from "../../utils/shared/decode";
import productsHandler from "../products/products.service";
import PageTypePreloadService from "./pageType.preload.service";
import { decodeSpecialCharacters, encodeSpecialCharacters } from "./pageType.helper";
import Logger from "../../utils/shared/core/Logger";

type ProductLeanDoc = { p_id?: string; sku?: string; _id?: unknown } | null;
type ParamTypeData = Record<string, any>;

function restoreYearRange(paramsTypeData: ParamTypeData[], originalYearRange: string | null) {
    if (!originalYearRange) return;
    const yearAttr = paramsTypeData.find((item) => item.type === "year");
    if (yearAttr) yearAttr.value = originalYearRange;
}

function construct404Response(errorMessage: string = ""): object {
    return {
        results: {
            error: {
                message: errorMessage || "Data Not Found",
                status_code: 404,
            },
        },
    };
}

function constructPDPRedirectResponse(request_url: string, part: any): object {
    const redirect_url = `/${part?.key || ""}`;
    return {
        results: {
            status_code: 301,
            site: "carparts.com",
            redirect_url,
            request_url: encodeSpecialCharacters(request_url),
        },
    };
}

function constructIncompleteDetailsPDPparams(
    paramsTypeData: ParamTypeData[],
    preFetchedSkuDoc: ProductLeanDoc,
    urlParams: string[]
) {
    try {
        const part = paramsTypeData.find((item) => item.type === "part");
        const brand = paramsTypeData.find((item) => item.type === "brand");

        if (!part || !part.key) {
            throw new Error("Missing 'part' in PDP URL parameters.");
        }
        if (!brand || !brand.key) {
            throw new Error("Missing 'brand' in PDP URL parameters.");
        }

        if (
            preFetchedSkuDoc &&
            preFetchedSkuDoc.sku &&
            (
                urlParams.includes(preFetchedSkuDoc.sku.toUpperCase()) ||
                urlParams.includes(preFetchedSkuDoc.sku.toLowerCase())
            )
        ) {
            urlParams.length = 0;
            urlParams.push(part.key, brand.key, preFetchedSkuDoc.sku);
            return urlParams
        }

        throw new Error("Incomplete /details PDP page URL: missing brand or SKU.");
    } catch (error: any) {
        const errorMessage = typeof error === 'string' ? error : (error?.message || JSON.stringify(error));
        console.error(errorMessage);
        throw new Error(errorMessage);
    }
}

function constructResponse(paramsTypeData: ParamTypeData[], request_url: string, page_type: string, preFetchedSkuDoc: object, isPagesCall?: boolean): object {
    const mappedItems = paramsTypeData.reduce((acc, item) => {
        if (item.type) acc[item.type] = item;
        else if (item.sku) acc["sku"] = item;
        return acc;
    }, {} as Record<string, any>);

    const attributes: Record<string, any> = {};

    if (mappedItems["make"]) {
        attributes.make = {
            make_id: mappedItems["make"].id?.toString(),
            make_name: mappedItems["make"].value,
            make: mappedItems["make"].key,
        };
    }
    if (mappedItems["model"]) {
        attributes.model = {
            model_id: mappedItems["model"].id?.toString(),
            model_name: mappedItems["model"].value,
            model: mappedItems["model"].key,
        };
    }
    if (mappedItems["submodel"] && mappedItems["submodel"].value !== mappedItems["model"].value) {
        attributes.submodel = {
            submodel_id: mappedItems["submodel"].id?.toString(),
            submodel_name: mappedItems["submodel"].value,
            submodel: mappedItems["submodel"].key,
        };
    }
    if (mappedItems["engine"]) {
        attributes.engine = {
            engine_id: mappedItems["engine"]?.id?.toString(),
            cylinders: mappedItems["engine"]?.cylinder?.toString(),
            liter: mappedItems["engine"]?.liter?.toString(),
        };
    }
    if (mappedItems["brand"]) {
        attributes.brand = {
            brand_id: mappedItems["brand"].id?.toString(),
            brand_name: mappedItems["brand"].value,
            brand: mappedItems["brand"].key,
        };
    }
    if (mappedItems["part"]) {
        attributes.part = {
            part_id: mappedItems["part"].id?.toString(),
            part_name: mappedItems["part"].value,
            part: mappedItems["part"].key,
        };
    }
    if (mappedItems["year"]) {
        attributes.year = {
            year_id: mappedItems["year"].id?.toString(),
            year: mappedItems["year"].value,
        };
    }
    if (mappedItems["sku"]) {
        attributes.sku = {
            product_id: mappedItems["sku"].p_id,
            sku: mappedItems["sku"].sku,
        };
    }
    if (mappedItems["tlc"]) {
        attributes.tlc = {
            tlc_id: mappedItems["tlc"].id?.toString(),
            tlc_category_name: mappedItems["tlc"].value,
            tlc_name: mappedItems["tlc"].key,
        };
    }
    if (mappedItems["category"]) {
        attributes.cat = {
            cat_id: mappedItems["category"].id?.toString(),
            cat_category_name: mappedItems["category"].value,
            cat_name: mappedItems["category"].key,
        };
        const tlc = mappedItems["category"]?.tlc?.[0];
        if (tlc) {
            attributes.cat.tlc_id = tlc.tlc_id?.toString();
            attributes.cat.tlc_category_name = tlc.tlc_value;
            attributes.cat.tlc_name = tlc.tlc_key;
        }
    }

    return {
        results: {
            status_code: 200,
            site: "carparts.com",
            page_type,
            request_url: encodeSpecialCharacters(request_url),
            attributes,
            ...(attributes?.sku?.sku.indexOf(".") !== -1 ? { append: 1 } : {}),
            ...(isPagesCall ? {productDetails: preFetchedSkuDoc} : {})
        },
    };
}

/**
 * Resolves the types of URL params by matching them to a strict pattern from patternPriority.
 * - The order of params in the URL must match the order in the pattern key.
 * - Each type can only be used once per URL.
 * - "make" must always be followed by "model" and model must match make_id.
 */
async function resolveParamTypesByPattern(
    urlParams: string[],
    paramsTypeData: ParamTypeData[],
    preFetchedSkuDoc: ProductLeanDoc,
    request_url: string
): Promise<{ pageType: string; paramTypes: string[]; paramsTypeData: ParamTypeData[] } | object> {
    try {
        const isDebugMode = process.env.PAGETYPE_DEBUG === 'true';
        const shouldLog = process.env.isBot !== "true" && process.env.NODE_ENV !== 'production';

        for (const param of urlParams) {
            if (param === "univ") continue;

            // Check if param exists in paramsTypeData by key
            const existsInParams = paramsTypeData.some(item => item.key === param);

            // If not found, check if it matches the prefetched SKU
            const matchesSku =
                preFetchedSkuDoc &&
                preFetchedSkuDoc.sku &&
                [preFetchedSkuDoc.sku.toLowerCase(), preFetchedSkuDoc.sku.toUpperCase()].includes(decodeSpecialCharacters(param));

            // If neither found in paramsTypeData nor matches SKU, return 404
            if (!existsInParams && !matchesSku) {
                return construct404Response(`Param "${param}" not found`);
            }
        }

        if (request_url.startsWith("/details") && urlParams.length < 4){
            try {
                urlParams = constructIncompleteDetailsPDPparams(paramsTypeData, preFetchedSkuDoc, urlParams);
            } catch (error) {
                return construct404Response(`Incomplete PDP page URL: ${error.message || error}`);
            }
        }

        // 1. Find all pattern keys that have the same number of segments as the URL params
        //    AND all expected types (except sku/univ) exist in paramsTypeData
        const availableTypes = paramsTypeData.map(item => item.type);
        const possiblePatterns = Object.keys(patternPriority).filter(key => {
            const expectedTypes = key.split('_');
            if (expectedTypes.length !== urlParams.length) return false;
            // Only require types that are not sku or univ
            return expectedTypes.every(type =>
                type === "sku" || type === "univ" || availableTypes.includes(type)
            );
        });

        // 2. Try each possible pattern in order
        for (const patternKey of possiblePatterns) {
            const expectedTypes = patternKey.split('_');
            const finalParams: ParamTypeData[] = [];
            let valid = true;

            // 3. For each param, try to match it to the expected type in the pattern
            for (let i = 0; i < urlParams.length; i++) {
                const param = urlParams[i];
                const expectedType = expectedTypes[i];

                // 0. Check if param exists in paramsTypeData by key
                const existsInData = paramsTypeData.some(item => item.key === param);

                // Only check for existence for non-sku/univ types
                if (expectedType !== "sku" && expectedType !== "univ" && !existsInData) {
                    valid = false;
                    break;
                }

                // 3a. Special handling for SKU: must match prefetched SKU doc
                if (expectedType === "sku") {
                    const sku = (param || "").toUpperCase();
                    if (preFetchedSkuDoc && preFetchedSkuDoc.sku?.toUpperCase() === decodeSpecialCharacters(sku) && preFetchedSkuDoc.p_id) {
                        finalParams.push(preFetchedSkuDoc);
                        continue;
                    }
                    valid = false;
                    // PDP redirect logic: if 3 params and both part and brand are present, redirect
                    if (
                        urlParams.length === 3 &&
                        paramsTypeData.some((item) => item.type === "part") &&
                        paramsTypeData.some((item) => item.type === "brand")
                    ) {
                        const part = paramsTypeData.find((item) => item.type === "part");
                        return constructPDPRedirectResponse(request_url || "", part);
                    } else {
                        return construct404Response(`SKU param "${param}" not found`);
                    }
                }

                // 3b. Special handling for "univ": just continue if param is "univ"
                if (expectedType === "univ" && (param || "").toLowerCase() === "univ") {
                    continue;
                }

                let matching: ParamTypeData | undefined;

                // 3c. Special handling for "model": must follow "make" and match make_id
                if (expectedType === "model") {
                    const make = finalParams.find(param => param.type === "make");
                    if (!make) {
                        valid = false;
                        return construct404Response(
                            `Model param "${param}" does not have a preceding make in the URL.`
                        );
                    }
                    matching = paramsTypeData.find(
                        (item) =>
                            item.type === "model" &&
                            item.key === param &&
                            item.make_id === make.id
                    );
                    if (!matching) {
                        valid = false;
                        return construct404Response(
                            `Model param "${param}" does not match any model with make_id "${make.id}".`
                        );
                    }
                } else {
                    // 3d. Default: find a matching entry by key and type
                    matching = paramsTypeData.find(
                        (item) => item.key === param && item.type === expectedType
                    );
                    if (!matching) {
                        valid = false;
                        break;
                    }
                }

                // 3e. If found, add to results
                if (matching) {
                    finalParams.push(matching);
                }
            }

            if (valid) {
                const pageType = patternPriority[patternKey];
                if (!pageType) {
                    continue;
                }
                return {
                    pageType,
                    paramTypes: expectedTypes,
                    paramsTypeData: finalParams,
                };
            }
        }

        return construct404Response(
            `Could not resolve param types for this URL. No matching pattern for params: [${urlParams.join(", ")}]`
        );
    } catch (error: any) {
        return construct404Response(`Error resolving param types: ${error?.message ?? error}`);
    }
}

/**
 * Get pageType data using Redis-first strategy with DocumentDB fallback
 * This function provides comprehensive logging for cache performance tracking
 */
async function getPageTypeDataWithFallback(urlParams: string[]): Promise<ParamTypeData[]> {
    const requestId = Math.random().toString(36).substr(2, 9);
    const isDebugMode = process.env.PAGETYPE_DEBUG === 'true';
    const shouldLog = process.env.isBot !== "true" && process.env.NODE_ENV !== 'production';

    try {
        // Try Redis first
        const cachedData = await PageTypePreloadService.getCachedPageTypeDataByKeys(urlParams);
        
        if (cachedData && cachedData.length > 0) {
            if (isDebugMode && shouldLog) {
                Logger.info(`[PageType-${requestId}] Redis HIT: Found ${cachedData.length}/${urlParams.length} items`);
            }
            
            // Check if we have all requested items in cache
            if (cachedData.length === urlParams.length) {
                // Complete cache hit - return cached data
                return cachedData;
            } else {
                // Partial cache hit - log but don't trigger repopulation
                if (shouldLog) {
                    Logger.info(`[PageType-${requestId}] Partial cache hit: Found ${cachedData.length}/${urlParams.length} items, falling back to DocumentDB for missing items`);
                }
            }
        } else {
            // Complete cache miss - only trigger repopulation if cache is unhealthy
            if (shouldLog) {
                Logger.warn(`[PageType-${requestId}] Complete cache miss: No items found in cache`);
            }
            
            // Only trigger repopulation if cache is actually unhealthy (skip during tests)
            if (process.env.NODE_ENV !== 'test') {
                setImmediate(async () => {
                    try {
                        const cacheStatus = await PageTypePreloadService.getCacheStatus();
                        if (!cacheStatus.healthy) {
                            if (shouldLog) Logger.info(`[PageType-${requestId}] Background repopulation: Cache not healthy, preloading...`);
                            const result = await PageTypePreloadService.repopulateCacheIfNeeded();
                            if (result.success) {
                                if (shouldLog) Logger.info(`[PageType-${requestId}] Background repopulation completed successfully`);
                            } else if (result.error !== 'Repopulation already in progress' && result.error !== 'Repopulation attempted too recently') {
                                Logger.error(`[PageType-${requestId}] Background repopulation failed:`, result.error);
                            }
                        }
                    } catch (error: any) {
                        Logger.error(`[PageType-${requestId}] Background repopulation error:`, error.message);
                    }
                });
            }
        }
        
    } catch (redisError: any) {
        Logger.error(`[PageType-${requestId}] Redis ERROR: ${redisError.message}, falling back to DocumentDB`);
    }
    
    // Fallback to DocumentDB for missing items or complete miss
    try {
        const PageTypeModel = getPageTypeModel();
        if (!PageTypeModel) {
            throw new Error('PageTypeModel not available');
        }
        
        const paramsTypeQuery = { key: { $in: urlParams } };
        const dbData = await PageTypeModel.find(paramsTypeQuery).lean();
        
        if (isDebugMode && shouldLog) {
            Logger.info(`[PageType-${requestId}] DocumentDB FALLBACK: Found ${dbData.length}/${urlParams.length} items`);
        }
        
        return dbData as ParamTypeData[];
        
    } catch (dbError: any) {
        Logger.error(`[PageType-${requestId}] DocumentDB ERROR: ${dbError.message}`);
        return [];
    }
}

const pageTypeHandler = async (query: QueryType, isPagesCall?: boolean) => {
    const requestId = Math.random().toString(36).substr(2, 9);
    const shouldLog = process.env.isBot !== "true" && process.env.NODE_ENV !== 'production';
    try {
        const isDebugMode = process.env.PAGETYPE_DEBUG === 'true';
        if (isDebugMode && shouldLog) {
            Logger.info(`[PageType-${requestId}] Starting pageType request: ${query.request_url}`);
        }
        
        // Model getters may be sync, but we keep them together here for clarity.
        const ProductsModel = getProductModel();
        const PageTypeModel = getPageTypeModel();

        const { request_url } = query;
        const requestUrl = request_url;
        const validRequestUrlRegEx = /^[/][a-zA-Z0-9\-_.](.*[a-zA-Z0-9/])?$/;

        if (!requestUrl) throw new Error("request_url is required");
        if (!validRequestUrlRegEx.test(requestUrl)) throw new Error("request_url is not valid");
        if (
            requestUrl.includes("_") &&
      (requestUrl.indexOf("/details") !== 0 || !requestUrl.includes(".html")) &&
      ["/Classics", "/RoadTests"].includes(requestUrl)
        ) {
            throw new Error("bad request_url");
        }

        const urlParams = requestUrl
            .split("/")
            .filter(Boolean)
            .map((param) => decodeForPageType(param || ""));

        // Detect year range (e.g., "2007-2009")
        let originalYearRange: string | null = null;
        for (let i = 0; i < urlParams.length; i++) {
            if (/^\d{4}-\d{4}$/.test(urlParams[i])) {
                originalYearRange = urlParams[i];
                urlParams[i] = urlParams[i].split("-")[0];
                break;
            }
        }

        if (urlParams[0] === "details") urlParams.shift();

        const urlParamsLength = urlParams.length;
        if (urlParamsLength > 8) return construct404Response("Too many URL parameters");

        // Build queries
        const paramsTypeQuery = { key: { $in: urlParams } };

        // Proactively prefetch the potential SKU (last segment) in parallel with page-type data.
        const lastParam = urlParams[urlParamsLength - 1];
        const shouldTrySku =
      !!lastParam &&
      (lastParam || "").toLowerCase() !== "univ" &&
      urlParamsLength > 2; // matches original condition where we only try SKU on last param for PDP shapes

        const skuCandidate = shouldTrySku ? (lastParam || "").toUpperCase() : "";

        // Redis-first lookup for pageType data with DocumentDB fallback
        const pageTypesPromise = getPageTypeDataWithFallback(urlParams);
        const skuPromise: Promise<ProductLeanDoc> = shouldTrySku
            ? (productsHandler({sku: decodeSpecialCharacters(skuCandidate) , op: "getProductDetails"}) as Promise<ProductLeanDoc>)
            : Promise.resolve(null);

        // Parallel wait
        const [paramsTypeDataRaw, preFetchedSkuDoc] = await Promise.all([pageTypesPromise, skuPromise]);
        const paramsTypeData = paramsTypeDataRaw as ParamTypeData[];

        // Restore year range on the fetched page-type docs
        restoreYearRange(paramsTypeData, originalYearRange);

        // Check if we have any data to work with
        if (!paramsTypeData || paramsTypeData.length === 0) {
            return construct404Response(`No data found for URL: ${request_url}. Database may be unavailable.`);
        }

        // Emergency bypass for pattern matching - useful for production incidents
        if (process.env.SKIP_PATTERN_MATCHING === 'true') {
            if (shouldLog) Logger.info(`[PageType-${requestId}] SKIP_PATTERN_MATCHING enabled - returning simple fallback`);

            // Create a simple fallback response based on available data
            const fallbackResponse = {
                results: {
                    status_code: 200,
                    site: "carparts.com",
                    page_type: "generic_page", // Safe fallback page type
                    request_url: encodeSpecialCharacters(request_url),
                    attributes: paramsTypeData.reduce((acc, item) => {
                        const typeKey = item.type.toLowerCase();
                        acc[typeKey] = {
                            [`${typeKey}_id`]: item.id?.toString() || "unknown",
                            [`${typeKey}_name`]: item.value || "Unknown",
                            [typeKey]: item.key || "unknown"
                        };
                        return acc;
                    }, {} as any),
                    bypass_mode: true
                }
            };
            
            if (shouldLog) Logger.info(`[PageType-${requestId}] Emergency bypass response returned`);
            return fallbackResponse;
        }

        // Normal pattern matching flow
        const result = await resolveParamTypesByPattern(
            urlParams,
            paramsTypeData,
            preFetchedSkuDoc,
            request_url
        );

        if ("results" in (result as any)) return result; // Early return for error or redirect

        const { paramTypes, paramsTypeData: finalParamsTypeData } = result as {
            paramTypes: string[];
            paramsTypeData: ParamTypeData[];
        };

        const pageTypeMapingKey = paramTypes.join("_");
        const page_type = patternPriority[pageTypeMapingKey];
        if (!page_type) return construct404Response(`No page_type found for key: ${pageTypeMapingKey}`);

        if (isDebugMode && shouldLog) {
            Logger.info(`[PageType-${requestId}] Request completed successfully`);
            Logger.info(`[PageType-${requestId}] Page Type: ${page_type}, Params: [${paramTypes.join(', ')}]`);
        }
        
        const response = constructResponse(finalParamsTypeData, request_url, page_type, preFetchedSkuDoc, isPagesCall);
        
        return response;
    } catch (error: any) {
        const errorMessage = typeof error === 'string' ? error : (error?.message || JSON.stringify(error));
        console.error("Error in pageTypeHandler", errorMessage);

        // Provide more specific error handling based on error type
        if (error.message?.includes('request_url is required')) {
            return construct404Response("Invalid request: URL is required");
        }

        if (error.message?.includes('request_url is not valid')) {
            return construct404Response("Invalid request: URL format is not valid");
        }

        if (error.message?.includes('bad request_url')) {
            return construct404Response("Invalid request: URL contains invalid characters");
        }

        return {
            message: "Error in pageTypeHandler",
            error: error?.message ?? error,
        };
    }
};

export default pageTypeHandler;
