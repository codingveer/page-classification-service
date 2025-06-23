import { FastifyRequest } from "fastify";
import { QueryType } from "./pageType.type";
import patternPriority from "./pattern.priority";
import { getProductModel, getPageTypeModel } from "../../database/models/index";
import { decodeForPageType } from "../../utils/shared/decode";

type ProductLeanDoc = { p_id?: string; sku?: string; _id?: unknown } | null;

const pageTypeHandler = async (
    query: QueryType
) => {
    try {
        const ProductsModel = getProductModel()
        const PageTypeModel = getPageTypeModel()

        const { request_url } = query;
        const requestUrl = request_url;
        const validRequestUrlRegEx = /^[/][a-zA-Z0-9\-_.](.*[a-zA-Z0-9/])?$/;
        if (!requestUrl) throw new Error("request_url is required");

        if (!validRequestUrlRegEx.test(requestUrl))
            throw new Error("request_url is not valid");

        if (
            requestUrl.includes("_") &&
            (requestUrl.indexOf("/details") !== 0 || !requestUrl.includes(".html")) &&
            ["/Classics", "/RoadTests"].includes(requestUrl)
        ) {
            throw new Error("bad request_url");
        }

        const urlParams = requestUrl.split("/").filter(Boolean).map(param => decodeForPageType(param || ""));

        // Detect year range (e.g., "2007-2009")
        let originalYearRange = null;
        let yearIndex = -1;
        for (let i = 0; i < urlParams.length; i++) {
            if (/^\d{4}-\d{4}$/.test(urlParams[i])) {
                originalYearRange = urlParams[i];
                yearIndex = i;
                // Replace with the lowest year for DB query
                urlParams[i] = urlParams[i].split('-')[0];
                break;
            }
        }

        if (urlParams[0] === "details" && urlParams.length <= 4)
            throw new Error("PDP request_url with vehicle is not valid");

        if (urlParams[0] === "details") urlParams.shift();

        const urlParamsLength = urlParams.length;

        if (urlParamsLength > 8) return construct404Response("Too many URL parameters");

        const paramsTypeQuery = { key: { $in: urlParams } };
        const paramsTypeData: Array<Record<string, any>> = await PageTypeModel.find(paramsTypeQuery).lean();

        // Restore year range in paramsTypeData if it was present
        if (originalYearRange) {
            const yearAttr = paramsTypeData.find(item => item.type === "year");
            if (yearAttr) {
                yearAttr.value = originalYearRange;
            }
        }

        const paramTypes = [];

        for (const [i, param] of urlParams.entries()) {
            let matchingParamTypes = paramsTypeData.filter((item) => item.key === param);
            if (matchingParamTypes && matchingParamTypes.length > 0) {

                // Sort if multiple and contains make/model/submodel
                if (matchingParamTypes.length > 1) {
                    const priority = ["make", "model", "submodel"];
                    matchingParamTypes = matchingParamTypes.sort((a, b) => {
                        const aIdx = priority.indexOf(a.type);
                        const bIdx = priority.indexOf(b.type);
                        if (aIdx === -1 && bIdx === -1) return 0; // neither is prioritized
                        if (aIdx === -1) return 1; // b is prioritized
                        if (bIdx === -1) return -1; // a is prioritized
                        return aIdx - bIdx; // both are prioritized, sort by priority
                    });
                }

                let type
                // for model paramType, verify if the make is present and make_id is same from the make paramTypeData
                if (matchingParamTypes[0].type === "model") {
                    const make = paramsTypeData.find((item) => item.type === "make");
                    const matchingModel = paramsTypeData.find((item) => item.type === "model" && item.key === param && item.make_id === make?.id);
                    if (make && matchingModel) {
                        paramTypes.push(matchingModel.type);
                        type = matchingModel.type
                    } else return construct404Response('make id not present in model document');
                } else {
                    paramTypes.push(matchingParamTypes[0].type);
                    type = matchingParamTypes[0].type
                }

                // once paramTypes updated, remove all the other values from paramsTypeData with same type
                paramsTypeData.forEach((item, index) => {
                    if (item.type === type && item.key !== param) {
                        paramsTypeData.splice(index, 1);
                    }
                });

            } else {
                if((param || '').toLowerCase() === 'univ') paramTypes.push("univ");
                else if (urlParamsLength > 2 && i === urlParamsLength - 1) {
                    // PDP page
                    const sku = param.toUpperCase();
                    const product = await ProductsModel.findOne(
                        { sku },
                        { p_id: 1, sku: 1, _id: 1 }
                    ).lean() as ProductLeanDoc;
                    if (product?.p_id) {
                        paramTypes.push("sku");
                        paramsTypeData.push(product)
                    }
                    else if (urlParamsLength === 3 && paramsTypeData.length > 1) {
                        const part = await paramsTypeData.find((item) => item.type === "part");
                        const brand = await paramsTypeData.find((item) => item.type === "brand");

                        if (part && brand) {
                            return constructPDPRedirectResponse(request_url, part);
                        }
                        else return construct404Response("Part or brand not found for PDP redirect");
                    }
                    else return construct404Response(`Product not found for SKU: ${sku}`);
                } else return construct404Response(`Parameter not found: ${param}`);
            }
        }

        // Joining the key parts with underscores to form the final key string
        const pageTypeMapingKey = paramTypes.join("_");

        const page_type = patternPriority[pageTypeMapingKey];
        if (!page_type) return construct404Response(`No page_type found for key: ${pageTypeMapingKey}`);

        const response = constructResponse(paramsTypeData, request_url, page_type);

        return response
    } catch (error) {
        console.error("Error in pageTypeHandler", error);
        return {
            message: "Error in pageTypeHandler",
            error: error?.message ?? error,
        };
    }
};

const construct404Response = (errorMessage: string = ''): object => {
    return {
        results: {
            error: {
                message: errorMessage || "Data Not Found",
                status_code: 404,
            },
        },
    };
};

const constructPDPRedirectResponse = (request_url: string, part): object => {
    const redirect_url = `/${part?.key || ''}`

    return {
        results: {
            status_code: 301,
            site: "carparts.com",
            redirect_url,
            request_url,
        },
    };
};

const constructResponse = (paramsTypeData, request_url: string, page_type: string): object => {
    // Mapping input items by their type
    const mappedItems = paramsTypeData.reduce((acc, item) => {
        if (item.type) acc[item.type] = item;
        else if (item.sku) acc["sku"] = item;
        return acc;
    }, {});

    const attributes: Record<string, any> = {};

    if (mappedItems["make"]) {
        attributes.make = {
            make_id: mappedItems["make"].id.toString(),
            make_name: mappedItems["make"].value,
            make: mappedItems["make"].key,
        };
    }

    if (mappedItems["model"]) {
        attributes.model = {
            model_id: mappedItems["model"].id.toString(),
            model_name: mappedItems["model"].value,
            model: mappedItems["model"].key,
        };
    }

    if (mappedItems["submodel"]) {
        attributes.submodel = {
            submodel_id: mappedItems["submodel"].id.toString(),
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
            brand_id: mappedItems["brand"].id.toString(),
            brand_name: mappedItems["brand"].value,
            brand: mappedItems["brand"].key,
        };
    }

    if (mappedItems["part"]) {
        attributes.part = {
            part_id: mappedItems["part"].id.toString(),
            part_name: mappedItems["part"].value,
            part: mappedItems["part"].key,
        };
    }

    if (mappedItems["year"]) {
        attributes.year = {
            year_id: mappedItems["year"].id.toString(),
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
            tlc_id: mappedItems["tlc"].id.toString(),
            tlc_category_name: mappedItems["tlc"].value,
            tlc_name: mappedItems["tlc"].key,
        };
    }

    if (mappedItems["category"]) {
        attributes.cat = {
            cat_id: mappedItems["category"].id.toString(),
            cat_category_name: mappedItems["category"].value,
            cat_name: mappedItems["category"].key,
        };

        const tlc = mappedItems["category"]?.tlc[0];
        if (tlc) {
            attributes.cat.tlc_id = tlc.tlc_id.toString();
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
        },
    };
};

export default pageTypeHandler;




