import { FastifyRequest } from "fastify";
import { QueryType } from "./autoSuggest.type";
import { autoSuggestDataMapper } from "./autoSuggest.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { getUserParameters } from "../../utils/helpers";

const autoSuggestHandler = async (req: FastifyRequest<{ Querystring: QueryType }>) => {
    const userParameters = getUserParameters(req)
    const constructorIO = constructorInstance(process.env.CONSTRUCTOR_STAGE_API_KEY || '');
    const size = req?.query?.size ? +req?.query?.size : 9
    const response = await constructorIO.autocomplete.getAutocompleteResults(req.query.q, {
        resultsPerSection: {
            'Search Suggestions': size,
        },
    },
        userParameters
    )
    const searchSuggestions = response.sections["Search Suggestions"]
    const formattedResponse = autoSuggestDataMapper(searchSuggestions)
    return formattedResponse
}

export default autoSuggestHandler