import { QueryType } from "./pageType.type";
import patternPriority from "./pattern.priority";
import { getProductModel, getPageTypeModel } from "../../database/models/index";
import { decodeForPageType } from "../../utils/shared/decode";
import productsHandler from "../products/products.service";

type ProductLeanDoc = { p_id?: string; sku?: string; _id?: unknown } | null;
type ParamTypeData = Record<string, any>;

const PRIORITY = ["make", "model", "submodel"] as const;

function sortByPriority(types: ParamTypeData[]): ParamTypeData[] {
    // Only sort if at least one type is in PRIORITY
    if (!types.some((t) => PRIORITY.includes(t.type))) return types;
    return [...types].sort((a, b) => {
        const aIdx = PRIORITY.indexOf(a.type);
        const bIdx = PRIORITY.indexOf(b.type);
        if (aIdx === -1 && bIdx === -1) return 0;
        if (aIdx === -1) return 1;
        if (bIdx === -1) return -1;
        return aIdx - bIdx;
    });
}

function removeOtherSameTypeEntries(
    paramsTypeData: ParamTypeData[],
    type: string,
    key: string
): ParamTypeData[] {
    return paramsTypeData.filter((item) => !(item.type === type && item.key !== key));
}

function getMatchingModel(paramsTypeData: ParamTypeData[], param: string): ParamTypeData | undefined {
    const make = paramsTypeData.find((item) => item.type === "make");
    return paramsTypeData.find(
        (item) => item.type === "model" && item.key === param && item.make_id === make?.id
    );
}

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
            request_url,
        },
    };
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
            request_url,
            attributes,
            ...(isPagesCall ? {productDetails: preFetchedSkuDoc} : {})
        },
    };
}

/**
 * Now pure: no DB calls inside. Consumes a prefetched SKU doc (if any).
 */
async function getParamTypes(
    urlParams: string[],
    paramsTypeData: ParamTypeData[],
    urlParamsLength: number,
    request_url: string,
    preFetchedSkuDoc: ProductLeanDoc
): Promise<{ paramTypes: string[]; paramsTypeData: ParamTypeData[] } | object> {
    const paramTypes: string[] = [];
    let paramsData = [...paramsTypeData];

    for (let i = 0; i < urlParams.length; i++) {
        const param = urlParams[i];
        let matchingParamTypes = paramsData.filter((item) => item.key === param);

        if (matchingParamTypes.length > 0) {
            if (matchingParamTypes.length > 1) {
                matchingParamTypes = sortByPriority(matchingParamTypes);
            }
            const selectedType = matchingParamTypes[0];

            if (selectedType.type === "model") {
                const matchingModel = getMatchingModel(paramsData, param);
                if (matchingModel) {
                    paramTypes.push(matchingModel.type);
                    paramsData = removeOtherSameTypeEntries(paramsData, matchingModel.type, param);
                } else {
                    return construct404Response("make id not present in model document");
                }
            } else {
                paramTypes.push(selectedType.type);
                paramsData = removeOtherSameTypeEntries(paramsData, selectedType.type, param);
            }
        } else {
            if ((param || "").toLowerCase() === "univ") {
                paramTypes.push("univ");
            } else if (urlParamsLength > 2 && i === urlParamsLength - 1) {
                // PDP page last segment: rely on prefetched SKU doc (if any)
                const sku = (param || "").toUpperCase();
                const product =
          preFetchedSkuDoc && preFetchedSkuDoc.sku?.toUpperCase() === sku
              ? preFetchedSkuDoc
              : null;

                if (product?.p_id) {
                    paramTypes.push("sku");
                    paramsData.push(product);
                } else if (urlParamsLength === 3 && paramsData.length > 1) {
                    const part = paramsData.find((item) => item.type === "part");
                    const brand = paramsData.find((item) => item.type === "brand");
                    if (part && brand) {
                        return constructPDPRedirectResponse(request_url, part);
                    } else {
                        return construct404Response("Part or brand not found for PDP redirect");
                    }
                } else {
                    return construct404Response(`Product not found for SKU: ${sku}`);
                }
            } else {
                return construct404Response(`Parameter not found: ${param}`);
            }
        }
    }

    return { paramTypes, paramsTypeData: paramsData };
}

const pageTypeHandler = async (query: QueryType, isPagesCall?: boolean) => {
    try {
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

        if (urlParams[0] === "details" && urlParams.length <= 4)
            throw new Error("PDP request_url with vehicle is not valid");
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

        const pageTypesPromise = PageTypeModel.find(paramsTypeQuery).lean();
        const skuPromise: Promise<ProductLeanDoc> = shouldTrySku
            ? (productsHandler({sku: skuCandidate, op: "getProductDetails"}) as Promise<ProductLeanDoc>)
            : Promise.resolve(null);

        // Parallel wait
        const [paramsTypeDataRaw, preFetchedSkuDoc] = await Promise.all([pageTypesPromise, skuPromise]);
        const paramsTypeData = paramsTypeDataRaw as ParamTypeData[];

        // Restore year range on the fetched page-type docs
        restoreYearRange(paramsTypeData, originalYearRange);

        // Resolve param types using the prefetched SKU (no DB calls inside)
        const result = await getParamTypes(
            urlParams,
            paramsTypeData,
            urlParamsLength,
            request_url,
            preFetchedSkuDoc
        );

        if ("results" in (result as any)) return result; // Early return for error or redirect

        const { paramTypes, paramsTypeData: finalParamsTypeData } = result as {
            paramTypes: string[];
            paramsTypeData: ParamTypeData[];
        };

        const pageTypeMapingKey = paramTypes.join("_");
        const page_type = patternPriority[pageTypeMapingKey];
        if (!page_type) return construct404Response(`No page_type found for key: ${pageTypeMapingKey}`);

        return constructResponse(finalParamsTypeData, request_url, page_type, preFetchedSkuDoc, isPagesCall);
    } catch (error: any) {
        console.error("Error in pageTypeHandler", error);
        return {
            message: "Error in pageTypeHandler",
            error: error?.message ?? error,
        };
    }
};

export default pageTypeHandler;
