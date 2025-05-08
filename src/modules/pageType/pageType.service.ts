import { FastifyRequest } from "fastify";
import { /* paramsTypeItem, */ QueryType } from "./pageType.type";
import patternPriority from "./pattern.priority";
import { getProductModel, getPageTypeModel } from "../../database/models/index";
import { decodeForPageType } from "../../utils/shared/decode";

// const noencodelist = ["/jc_whitney"];

const pageTypeHandler = async (
    req: FastifyRequest<{ Querystring: QueryType }>
) => {
    try {
        const ProductsModel = getProductModel()
        const PageTypeModel = getPageTypeModel()

        // const pdppla = false
        const { request_url } = req.query;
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
        // else {
        //     requestUrl = noencodelist.includes(requestUrl)
        //         ? requestUrl
        //         : requestUrl.replace(/_/g, " ");
        // }

        const urlParams = requestUrl.split("/").filter(Boolean).map(param => decodeForPageType(param || ""));

        if (urlParams[0] === "details" && urlParams.length <= 4)
            throw new Error("PDP request_url with vehicle is not valid");

        if(urlParams[0] === "details") urlParams.shift();

        const urlParamsLength = urlParams.length;


        // const testDetails = (request_url.includes("/details") || request_url.includes(".html")) && !pdppla;
        // if (urlParamsLength > 9 || (testDetails && urlParamsLength !== 3)) {
        //     throw new Error("BadRequest 1");
        // }


        if (urlParamsLength > 8) return construct404Response()

        const paramsTypeQuery = { key: { $in: urlParams } };
        const paramsTypeData = await PageTypeModel.find(paramsTypeQuery);

        const paramTypes = []
        
        for (const [i, param] of urlParams.entries()) {
            const paramType = paramsTypeData.find((item) => item.key === param);
            if (paramType) {

                // if the paramType.type is "model", verify if the make is present and make_id is same from the make paramTypeData
                if (paramType.type === "model") {
                    const make = paramsTypeData.find((item) => item.type === "make");
                    if (make && make.id !== paramType.make_id) {
                        return construct404Response();
                    }
                }
                paramTypes.push(paramType.type);
            } else {
                if (urlParamsLength > 2 && i === urlParamsLength - 1) {
                    // PDP page
                    const sku = param.toUpperCase();
                    const product = await ProductsModel.findOne(
                        { sku },
                        { p_id: 1, sku: 1, _id: 1 }
                    );
                    if (product?.p_id) {
                        paramTypes.push("sku");
                        paramsTypeData.push(product)
                    }
                    else if (urlParamsLength === 3 && paramsTypeData.length > 1) {
                        const part = await paramsTypeData.find((item) => item.type === "part");
                        const brand = await paramsTypeData.find((item) => item.type === "brand");

                        if(part && brand) {
                            return constructPDPRedirectResponse(request_url, part);
                        }
                        else return construct404Response()
                    }
                    else return construct404Response()
                } else return construct404Response()

            }
        }

        // Join the key parts with underscores to form the final key string
        const pageTypeMapingKey = paramTypes.join("_");

        const page_type = patternPriority[pageTypeMapingKey];
        if (!page_type) return construct404Response()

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

const construct404Response = (): object => {
    return {
        results: {
            error: {
                message: "Data Not Found",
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
    // Map input items by their type for easier access
    const mappedItems = paramsTypeData.reduce((acc, item) => {
        if(item.type) acc[item.type] = item;
        else if(item.sku) acc["sku"] = item;
        return acc;
    }, {});

    // Dynamically construct the attributes object based on available data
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
            brand: mappedItems["brand"].key, // Replace spaces with dashes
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
        attributes.tlc = {
            tlc_id: "5",
            tlc_category_name: "Auto Body Parts & Mirrors",
            tlc_name: "auto-body-parts-and-mirrors",
            cat_id: mappedItems["category"].id.toString(),
            cat_category_name: mappedItems["category"].value,
            cat_name: mappedItems["category"].key,
        };
    }

    // Construct the final response object
    return {
        results: {
            status_code: 200,
            site: "carparts.com",
            page_type,
            request_url,
            attributes,
            // skipcache: 0,
            append: 1,
        },
    };
};

export default pageTypeHandler;




