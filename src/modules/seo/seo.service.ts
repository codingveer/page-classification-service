import { FastifyRequest } from "fastify";
import { ISeoRequest, AllowedSeoOpTypes, ISeoDataFormat } from "./seo.type";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { GetBrowseFacetOptionsResponse } from "@constructor-io/constructorio-node/src/types";

/**
 * 
 * @param req 
 * @returns 
 */
const seoHandler = async (req: FastifyRequest<{ Querystring: ISeoRequest }>): Promise<object> => {
    //Brands and Parts are fetched from facet options and
    //Makes are fetched from fitment selector index
    const CIO = constructorInstance("key_4rqb86yvgWiFMTWA")
    let constructorData
    if (req.query.op !== AllowedSeoOpTypes.Make) {
        constructorData = await CIO.browse.getBrowseFacetOptions(
            req.query.op
        );
    } else {
        return {
            data: {
                listing: []
            }
        }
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

const getFormattedSeoResp = (seoData: {value: string}[], op: string): ISeoDataFormat[] => {
    return seoData.map((data: { value: string; }): ISeoDataFormat => (op === "brand"? 
        {
            text: data.value, link: `/${formLink(data.value)}`, pruned: false
        } : {
            text: data.value, link: `/${formLink(data.value)}`
        })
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
    constructorData: GetBrowseFacetOptionsResponse
) => {
    const { op } = req.query
    let formattedResponse: object[] = [{}]

    const facetOptions = constructorData?.response?.facets
    const seoResponse = facetOptions?.length ? facetOptions[0].options : []

    switch (op) {
        case AllowedSeoOpTypes.Brand:
            formattedResponse = getFormattedSeoResp(seoResponse, op);
            break;

        case AllowedSeoOpTypes.Part:
            formattedResponse = getFormattedSeoResp(seoResponse, op);
            break;
    
        case AllowedSeoOpTypes.Make:
            formattedResponse = []
            break;

        default:
            formattedResponse = []
            break;
    }

    return {
        data: {
            listing: formattedResponse
        }
    }
}

export default seoHandler;