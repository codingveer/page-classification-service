import { FastifyRequest } from "fastify";
import { paramsTypeItem, QueryType } from "./pageType.type";
import patternPriority from "./pattern.priority";
import { Products as ProductsModel, PageType as PageTypeModel } from "../../database/models/index";
import {
    _
} from 'lodash';
import decode from "../../utils/shared/decode";

const noencodelist = ["/jc_whitney"];

const pageTypeHandler = async (
    req: FastifyRequest<{ Querystring: QueryType }>
) => {
    try {
        const pdppla = false
        const { request_url } = req.query;
        let requestUrl = request_url;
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
        } else {
            requestUrl = noencodelist.includes(requestUrl)
                ? requestUrl
                : requestUrl.replace(/_/g, " ");
        }

        const urlParams = requestUrl.split("/").filter(Boolean).map(param => decode(param.toLowerCase()));
        console.log('====================================');
        console.log({urlParams});
        console.log('====================================');

        if (urlParams[0] === "details" && urlParams.length <= 4)
            throw new Error("PDP request_url with vehicle is not valid");

        const urlParamsLength = urlParams.length;
        const testDetails = (request_url.includes("/details") || request_url.includes(".html")) && !pdppla;

        // if (urlParamsLength > 9 || (testDetails && urlParamsLength !== 3)) {
        //     throw new Error("BadRequest 1");
        // }

        if(urlParams[0] === "details") {
            urlParams.shift();
            urlParams[urlParams.length -1] = urlParams[urlParams.length -1].replace(".html", "")
        }

        const paramsTypeQuery = { key: { $in: urlParams } };
        console.time(`paramsTypeQuery`);
        const paramsTypeData = await PageTypeModel.find(paramsTypeQuery);
        console.log('====================================');
        console.log({paramsTypeData});
        console.log('====================================');
        console.timeEnd(`paramsTypeQuery`);

        const paramTypes = []
        
        for (const [i, param] of urlParams.entries()) {
            const paramType = paramsTypeData.find((item) => item.key === param);
            if (paramType) {
                paramTypes.push(paramType.type);
            } else {
                if (urlParamsLength > 2 && i === urlParamsLength - 1) {
                    const sku = param.toUpperCase();
                    console.time(`sku: ${sku}`);
                    const product = await ProductsModel.findOne(
                        { sku },
                        { p_id: 1, sku: 1, _id: 1 }
                    );
                    console.timeEnd(`sku: ${sku}`);
                    if (product?.p_id) {
                        paramTypes.push("sku");
                        paramsTypeData.push(product)
                    }
                    else throw new Error("BadRequest 2");
                } 
                else if (urlParamsLength === 1){
                    console.time(`category: ${param}`);
                    const category = await ProductsModel.findOne(
                        {
                            $or: [
                                { topLevelCategory: param },
                                { subCategory: param },
                            ],
                        },
                        { topLevelCategory: 1, subCategory: 1, _id: 1 }
                    );
                    console.timeEnd(`category: ${param}`);
                }
                else {
                    return construct404Response()

                }
            }
        }

        // Join the key parts with underscores to form the final key string
        const pageTypeMapingKey = paramTypes.join("_");
        console.log('====================================');
        console.log({pageTypeMapingKey});
        console.log('====================================');

        const page_type = patternPriority[pageTypeMapingKey];
        if (!page_type) throw new Error("Bad Request 1");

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
        custom_code: 121,
        status_code: 404,
        type: "custom",
        exception_class: "Error\\Exception\\DataNotFound",
      },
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

    console.log('====================================');
    console.log({mappedItems});
    console.log('====================================');

    // Dynamically construct the attributes object based on available data
    const attributes: Record<string, any> = {};
    

    if (mappedItems["year"]) {
        attributes.year = {
            year_id: mappedItems["year"].id.toString(),
            year: mappedItems["year"].value,
        };
    }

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

    attributes.engine = {
        engine_id: mappedItems["engine"]?.id?.toString(),
        cylinders: mappedItems["engine"]?.cylinder?.toString(),
        liter: mappedItems["engine"]?.liter?.toString(),
    };

    if (mappedItems["part"]) {
        attributes.part = {
            part_id: mappedItems["part"].id.toString(),
            part_name: mappedItems["part"].value,
            part: mappedItems["part"].key,
        };
    }

    if (mappedItems["brand"]) {
        attributes.brand = {
            brand_id: mappedItems["brand"].id.toString(),
            brand_name: mappedItems["brand"].value,
            brand: mappedItems["brand"].key.replace(/\s+/g, "-"), // Replace spaces with dashes
        };
    }

    if (mappedItems["sku"]) {
        attributes.sku = {
            product_id: mappedItems["sku"].p_id,
            sku: mappedItems["sku"].sku,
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




