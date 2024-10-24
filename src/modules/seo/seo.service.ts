import { FastifyRequest } from "fastify";
import { ISeoRequest, AllowedSeoOpTypes, ISeoDataFormat } from "./seo.type";
import { constructorInstance } from "../../utils/helpers/constructorInstance";


import {
    GetBrowseResultsResponse,
    GetBrowseResultsResponseData
} from "@constructor-io/constructorio-node/src/types";
import { getUserParameters } from "../../utils/helpers";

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

export default seoHandler;