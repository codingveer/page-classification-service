import { FastifyRequest } from "fastify";
import { QueryType } from "./autoSuggest.type";
import { autoSuggestDataMapper, getProductResponse } from "./autoSuggest.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { getUserParameters } from "../../utils/helpers";
import { createFitmentFilter } from "../search/search.helpers";

const autoSuggestHandler = async (req: FastifyRequest<{ Querystring: QueryType }>) => {
    const userParameters = getUserParameters(req)
    const force_index = req?.query?.force_index
    const constructorIO = constructorInstance(force_index);
    const size = req?.query?.size ? +req?.query?.size : 9;
    const fitmentFilter = req.query.vehicle ? createFitmentFilter(req.query.vehicle) : {};
    const productFilter = {
        filtersPerSection: {
            Products: {
                ...fitmentFilter
            },
        },
    }

    const payload = {
        resultsPerSection: {
            'Search Suggestions': size,
            'Products': +size === 6 ? 3 : 4
        },
        ...(req.query?.vehicle ? { ...productFilter } : {})
    }

    const response = await constructorIO.autocomplete.getAutocompleteResults(req.query.q, 
        {
            ...payload
        },
        userParameters
    )
    if (process.env.ENABLE_CONSOLE_LOG === 'true') {
        console.log(`-- payload:{ query:${req.query.q} -- resultsPerSection:Search Suggestions:${size}} -- user parameters : ${JSON.stringify(userParameters)}`);
    }
    const searchSuggestions = response.sections["Search Suggestions"]

    const formattedResponse = autoSuggestDataMapper(searchSuggestions)
    const formattedProducts = getProductResponse(response.sections?.Products, req.query?.vehicle)

    return {
        ...formattedResponse, products: formattedProducts
    }
}

export default autoSuggestHandler