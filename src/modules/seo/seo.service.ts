import { FastifyRequest } from "fastify";
import { ISeoRequest, AllowedSeoOpTypes } from "./seo.type";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import recordExecutionTime from "../../utils/helpers/recordExecutionTime";
import { GetBrowseFacetOptionsResponse } from "@constructor-io/constructorio-node/src/types";

const seoHandler = async (req: FastifyRequest<{ Querystring: ISeoRequest }>) => {
    try {
        const injectTimer = recordExecutionTime();
        const CIO = constructorInstance("key_ez5f1M8x2Vg8qhEv");
        const constructorData = await CIO.browse.getBrowseFacetOptions(
            'part'
        );
        console.log(constructorData)
        return constructorData


    } catch (error: any) {
        throw new Error(error);
    }

    // const response = await constructorIO.search.getSearchResults(req.query.q)
    // switch (req.query.op) {
    //     case AllowedSeoOpTypes.Parts:
    //         return { [AllowedSeoOpTypes.Parts]: [] };
    //     case AllowedSeoOpTypes.Brands:
    //         return { [AllowedSeoOpTypes.Brands]: [] };
    //     case AllowedSeoOpTypes.Makes:
    //         return { [AllowedSeoOpTypes.Makes]: [] };
    // }
    // const formattedResponse = seoDataMapper(seoSuggestions)
    // return formattedResponse
}


/**
 * Manipulates special chars to form "link"
 *
 * @param {object} str
 * @returns {string}
 */
const formLink = (str: string): string => {
    return str.toLowerCase()
        .replace(/ /g, "-")
        .replace(/\//g, "-")
        .replace(/&/g, "-and-")
        .replace(/[-]+/g, "-");
};


const formatSeoResponse = (
    req: FastifyRequest<{ Querystring: ISeoRequest }>,
    constructorData: GetBrowseFacetOptionsResponse
) => {
    let formattedvalues: object[] = [{}]

    const facets = constructorData.data.response.facets[0].options
    facets.map((data) => {
        return {
            text: data.value,
            link: `/${formLink(data.value)}`,
        }
    })

    return {
        data: {
            listing: formattedvalues
        }
    }

    //     "data": {
    //         "response": {
    //             "facets": [
    //                 {
    //                     "display_name": "part",
    //                     "name": "part",
    //                     "type": "multiple",
    //                     "options": [

}

// {
//   "data": {
//     "listing": [
//       {
//         "text": "034 Motorsport",
//         "link": "/034-motorsport",
//         "pruned": true
//       },

export default seoHandler