import { FastifyRequest } from "fastify";
import { QueryType } from "./autoSuggest.type";
import { autoSuggestDataMapper } from "./autoSuggest.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { getUserParameters } from "../../utils/helpers";

const autoSuggestHandler = async (req: FastifyRequest<{ Querystring: QueryType }>) => {
    const userParameters = getUserParameters(req)
    const force_index = req?.query?.force_index
    const constructorIO = constructorInstance(force_index);
    const size = req?.query?.size ? +req?.query?.size : 9
    const response = await constructorIO.autocomplete.getAutocompleteResults(req.query.q, {
        resultsPerSection: {
            'Search Suggestions': size,
        },
    },
    userParameters
    )
    if (process.env.ENABLE_CONSOLE_LOG === 'true') {
        console.log(`-- payload:{ query:${req.query.q} -- resultsPerSection:Search Suggestions:${size}} -- user parameters : ${JSON.stringify(userParameters)}`);
    }
    const searchSuggestions = response.sections["Search Suggestions"]
    const formattedResponse = autoSuggestDataMapper(searchSuggestions)
    return formattedResponse
}

export default autoSuggestHandler