import _ from "lodash"
import { FastifyRequest } from "fastify";
import { ISeoRequest, AllowedSeoOpTypes, ISeoDataFormat } from "./seo.type";
import { constructorInstance } from "../../utils/helpers/constructorInstance";


import {
    GetBrowseResultsResponse,
    GetBrowseResultsResponseData
} from "@constructor-io/constructorio-node/src/types";
import { defaults, getUserParameters } from "../../utils/helpers";
import { encodeImage, seoEncode } from "../itemGroups/itemGroups.helpers";


const { cpVLPURL, imageUrl, jpgImageFileExtension } = defaults;
/**
 * 
 * @param req 
 * @returns 
 */
const seoHandler = async (req: FastifyRequest<{ Querystring: ISeoRequest }>): Promise<object> => {
    //Brands and Parts are fetched from facet options and
    //Makes are fetched from fitment selector index
    const userParameters = getUserParameters(req)
    const force_index = req?.query?.force_index
    const apiKey = req.query.op === AllowedSeoOpTypes.Make
        ? "vehicle"
        : force_index

    const CIO = constructorInstance(apiKey);
    const filters: object = req.query.wos == 'true' ? { filters: { wholesale: 1 } } : {}
    let constructorData
    if (req.query.op !== AllowedSeoOpTypes.Make) {
        constructorData = await CIO.browse.getBrowseFacetOptions(req.query.op, filters, userParameters);
        if (process.env.ENABLE_CONSOLE_LOG === 'true') {
            console.log(`-- payload : { op:${req.query.op} filters :${req.query.wos == 'true' ? { filters: { wholesale: 1 } } : {}} } -- user parameters : ${JSON.stringify(userParameters)}`);
        }
    } else {
        constructorData = await CIO.browse.getBrowseResults(
            'fitment',
            'all',
            { section: 'Makes', resultsPerPage: 200 },
            userParameters
        );
        const sectionData={ section: 'Makes', resultsPerPage: 200 }
        console.log(`-- payload : { fitment, all, sections:${JSON.stringify(sectionData)}} } -- user parameters : ${userParameters}`);
    }

    return formatSeoResponse(req, constructorData);
}

/**
 * 
 * @param str 
 * @returns 
 */
const formLink = (str: string): string => {
    return str.toLowerCase()
        .replace(/ /g, "-")
        .replace(/\//g, "-")
        .replace(/&/g, "-and-")
        .replace(/[-]+/g, "-");
};

/**
 * 
 * @param seoData 
 * @param op 
 * @returns ISeoDataFormat[]
 */
const getFormattedSeoResp = (seoData: { value: string }[], op: string): ISeoDataFormat[] => {
    seoData.sort((a, b) => a.value.localeCompare(b.value));
    return seoData.map((data: { value: string }): ISeoDataFormat => (
        op === "brand" || op === "make" ?
            {
                text: data.value,
                link: `/${formLink(data.value)}`,
                pruned: false
            } : {
                text: data.value,
                link: `/${formLink(data.value)}`
            }
    )
    );
}

/**
 * 
 * @param req 
 * @param constructorData 
 * @returns 
 */
const formatSeoResponse = (
    req: FastifyRequest<{ Querystring: ISeoRequest }>,
    constructorData: GetBrowseResultsResponse | GetBrowseResultsResponseData
) => {
    const { op } = req.query
    let formattedResponse: object[] = [{}]
    let seoResponse;

    switch (op) {
        case AllowedSeoOpTypes.Brand:
        case AllowedSeoOpTypes.Part:
            seoResponse = constructorData?.response?.facets?.[0]?.options || [];
            formattedResponse = getFormattedSeoResp(seoResponse, op);
            break;

        case AllowedSeoOpTypes.Make:
            seoResponse = constructorData?.response?.results || [];
            formattedResponse = getFormattedSeoResp(seoResponse, op);
            break;

        default:
            break;
    }

    return {
        data: {
            listing: formattedResponse
        }
    }
}

const orderTypes = {
    ascending: "asc",
    descending: "desc",
};

export const formatSeoRefinementsResp = (pageType, data) => {
    // sort alphabetically
    data = _.mapValues(data, (value, key) =>
        _.isArray(value)
            ? _.orderBy(
                value,
                null,
                key === "years" ? orderTypes.descending : orderTypes.ascending
            )
            : value
    );

    switch (pageType) {
        case "part": {
            const { part = "", brands = [], makes = [], pruned = "" } = data;
            return {
                shopByBrands: formStructuredResp(
                    brands,
                    part,
                    pageType,
                    "shopByBrands",
                    true,
                    [],
                    pruned
                ),
                shopByMakes: formStructuredResp(
                    makes,
                    part,
                    pageType,
                    "shopByMakes",
                    true,
                    [],
                    pruned
                ),
            };
        }
        case "make": {
            const { model = [], part = [], make = "" } = data;
            return {
                shopByModels: formStructuredResp(
                    model,
                    make,
                    pageType,
                    "shopByModels",
                    false
                ),
                topParts: formStructuredResp(part, make, pageType, "topParts", true),
            };
        }
        case "brand": {
            const { part = [], brand = "" } = data;
            return {
                shopByParts: formStructuredResp(part, brand, pageType, "shopByParts"),
            };
        }
        case "make_part": {
            const { model = [], part = "", make = "" } = data;
            return {
                shopByModels: formStructuredResp(
                    model,
                    { make, part },
                    pageType,
                    "shopByModels",
                    false
                ),
            };
        }
        case "make_model": {
            const { part = [], make = "", model = "" } = data;
            return {
                topParts: formStructuredResp(
                    part,
                    { make, model },
                    pageType,
                    "topParts",
                    true
                ),
            };
        }
        case "brand_part": {
            const { brands = [], part = "", pruned = "" } = data;
            return {
                shopByBrands: formStructuredResp(
                    brands,
                    part,
                    pageType,
                    "shopByBrands",
                    true,
                    [],
                    pruned
                ),
            };
        }
        case "make_model_part": {
            const { part = "", make = "", model = "", years = [] } = data;
            return {
                shopByYears: formStructuredResp(
                    years,
                    { make, model, part },
                    pageType,
                    "shopByYears",
                    false
                ),
            };
        }
        case "year_make_model": {
            const { parts = [], make = "", model = "", year = "" } = data;
            return {
                shopByParts: formStructuredResp(
                    parts,
                    { make, model, year },
                    pageType,
                    "shopByParts",
                    false
                ),
            };
        }
    }
};

const formStructuredResp = (
    keys,
    pageTypeValue,
    pageType,
    responseKey,
    addImageLink = true,
    skuCount = [],
    pruned = "true"
) => {
    if (pruned === "false") {
        keys =
      responseKey === "shopByMakes"
          ? _.difference(keys, global.__DEAD_MAKES__)
          : responseKey === "shopByBrands"
              ? _.difference(keys, global.__DEAD_BRANDS__)
              : keys;
    }

    console.log("====================================");
    console.log(
        JSON.stringify({
            keys,
            pageTypeValue,
            pageType,
            responseKey,
            addImageLink,
            skuCount,
            pruned,
        })
    );
    console.log("====================================");

    return _.reduce(
        keys,
        (result, key) => {
            const addNode =
        (_.toLower(pageType) === "brand" && {
            isNew: false,
            description: "",
        }) ||
        {};

            return [
                ...result,
                {
                    image: addImageLink ? formImageLink(key) : undefined,
                    link: `${constructSEOLink(
                        key,
                        pageTypeValue,
                        pageType,
                        responseKey
                    )}`,
                    text: formText(key, pageTypeValue, pageType, responseKey),
                    pruned:
            responseKey === "shopByMakes"
                ? _.includes(global.__DEAD_MAKES__, key)
                : responseKey === "shopByBrands"
                    ? _.includes(global.__DEAD_BRANDS__, key)
                    : undefined,
                    ...addNode,
                },
            ];
        },
        []
    );
};

const formText = (key, pageTypeValue, pageType, responseKey) => {
    switch (pageType) {
        case "part":
            {
                //shopByBrands ===> brand + part
                //shopByMakes ===> make + part
                if (responseKey === "shopByBrands" || responseKey === "shopByMakes")
                    return `${key} ${pageTypeValue}`;
            }
            break;
        case "make":
            {
                //shopByModels ===> make + model parts
                //topParts ==> make + partname
                if (responseKey === "shopByModels")
                    return `${pageTypeValue} ${key} Parts`;
                if (responseKey === "topParts") return `${pageTypeValue} ${key}`;
            }
            break;
        case "brand":
            //shopByParts ===> part
            if (responseKey === "shopByParts") return `${key}`;
            break;
        case "make_part":
            {
                //shopByModels ===> make + model + part
                const { make, part } = pageTypeValue;
                if (responseKey === "shopByModels") return `${make} ${key} ${part}`;
            }
            break;
        case "make_model":
            {
                const { make, model } = pageTypeValue;
                if (responseKey === "topParts") return `${make} ${model} ${key}`;
                if (responseKey === "yearMakeModel") return `${key}`;
            }
            break;
        case "brand_part":
            //shopByBrands ===> brand + part
            if (responseKey === "shopByBrands") return `${key} ${pageTypeValue}`;
            break;
        case "make_model_part":
            if (responseKey === "shopByYears") return `${key}`;
            break;
        case "year_make_model":
            {
                //shpByParts ===> year + make + model + part
                const { make, model, year } = pageTypeValue;
                if (responseKey === "shopByParts")
                    return `${year} ${make} ${model} ${key}`;
            }
            break;
    }
};

const constructSEOLink = (key, pageTypeValue, pageType, responseKey) => {
    key = seoEncode(key);
    if (typeof pageTypeValue !== "object") {
        pageTypeValue = seoEncode(pageTypeValue);
    }

    switch (pageType) {
        case "part":
            {
                //shopByBrands ===> /brand/part
                //shopByMakes ===> /part/make
                if (responseKey === "shopByBrands") return `/${key}/${pageTypeValue}`;
                if (responseKey === "shopByMakes") return `/${pageTypeValue}/${key}`;
            }
            break;
        case "make":
            {
                //shopByModels ===> /make/model
                //topParts ==> /part/make
                if (responseKey === "shopByModels") return `/${pageTypeValue}/${key}`;
                if (responseKey === "topParts") return `/${key}/${pageTypeValue}`;
            }
            break;
        case "brand":
            //shopByParts ===> /brand/part
            if (responseKey === "shopByParts") return `/${pageTypeValue}/${key}`;
            break;
        case "make_part":
            {
                //shopByModels ===> /part/make/model
                const { make, part } = pageTypeValue;
                if (responseKey === "shopByModels")
                    return `/${seoEncode(part)}/${seoEncode(make)}/${key}`;
            }
            break;
        case "make_model":
            {
                let { make, model } = pageTypeValue;
                if (responseKey === "yearMakeModel") {
                    const updatedMakeWithUnderscore = _.split(make, " ").join("_");
                    const updatedModelWithUnderscore = _.split(model, " ").join("_");
                    return `${cpVLPURL}${key}/${updatedMakeWithUnderscore}/${updatedModelWithUnderscore}`;
                }
                make = seoEncode(make);
                model = seoEncode(model);
                if (responseKey === "topParts") return `/${key}/${make}/${model}`;
            }
            break;
        case "brand_part":
            //shopByBrands ===> /brand/part
            if (responseKey === "shopByBrands") return `/${key}/${pageTypeValue}`;
            break;
        case "make_model_part":
            {
                let { make, model, part } = pageTypeValue;
                make = seoEncode(make);
                model = seoEncode(model);
                part = seoEncode(part);
                if (responseKey === "shopByYears")
                    return `/${part}/${make}/${model}/${key}`;
            }
            break;
        case "year_make_model":
            {
                const { make, model, year } = pageTypeValue;
                if (responseKey === "shopByParts")
                    return `/${key}/${seoEncode(make)}/${seoEncode(model)}/${year}`;
            }
            break;
    }
};

const formImageLink = (key) => {
    const image = encodeImage(_.toLower(key));
    return `${imageUrl}${_.toLower(image)}${jpgImageFileExtension}`;
};

export default seoHandler;