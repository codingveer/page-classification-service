import { FastifyRequest } from "fastify";
import { QueryType } from "./autoSuggest.type";
import { autoSuggestDataMapper } from "./autoSuggest.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";

const autoSuggestHandler = async(req: FastifyRequest<{Querystring: QueryType}>) => {
    const constructorIO = constructorInstance(process.env.CONSTRUCTOR_PROD_API_KEY || '');
    const response = await constructorIO.autocomplete.getAutocompleteResults(req.query.q)
    const searchSuggestions = response.sections["Search Suggestions"]
    const formattedResponse = autoSuggestDataMapper(searchSuggestions)
    return formattedResponse
}

export default autoSuggestHandler