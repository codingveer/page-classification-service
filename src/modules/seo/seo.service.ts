import { FastifyRequest } from "fastify";
import { ISeoRequest, AllowedSeoOpTypes } from "./seo.type";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { GetBrowseFacetOptionsResponse } from "@constructor-io/constructorio-node/src/types";

const __DEAD_MAKES__ = [] = []
const __DEAD_BRANDS__: string[] = []

const seoHandler = async (req: FastifyRequest<{ Querystring: ISeoRequest }>) => {
    try {
        const CIO = constructorInstance("key_ez5f1M8x2Vg8qhEv");
        let constructorData
        if (req.query.op !== AllowedSeoOpTypes.Make) {
            constructorData = await CIO.browse.getBrowseFacetOptions(
                req.query.op
            );
        } else {
            // constructorData = await CIO.browse.getBrowseResults(
            //     'fitment',
            //     'all',
            //     { section: 'makes', resultsPerPage: 200 }
            // );
            return {
                data: {
                    listing: []
                }
            }
        }

        return formatSeoResponse(req, constructorData);
    } catch (error: any) {
        throw new Error(error);
    }
}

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
    const { op, pruned = "", } = req.query
    let formattedResponse: object[] = [{}]

    const facetOptions = constructorData?.response?.facets
    let seoResponse = facetOptions?.length ? facetOptions[0].options : []

    switch (op) {
        case AllowedSeoOpTypes.Brand:
            // when pruned is added as a query parameter, then we are filtering out the pruned make and brand from the seoResponse.
            // In the searchapi code __DEAD_BRANDS__ and __DEAD_MAKES__ are fetched from miscellenios index
            if (pruned === "false") {
                seoResponse = op === "brand"
                    ? seoResponse.filter((item: string) => !__DEAD_BRANDS__.includes(item))
                    : seoResponse;
            }
            formattedResponse = seoResponse.map((data: any) => {
                return {
                    text: data.value,
                    link: `/${formLink(data.value)}`,
                    pruned: op === "brand"
                        ? __DEAD_BRANDS__.includes(data.value)
                        : undefined,
                }
            })
            break;

        case AllowedSeoOpTypes.Part:
            formattedResponse = seoResponse.map((data: any) => {
                return {
                    text: data.value,
                    link: `/${formLink(data.value)}`
                }
            })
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