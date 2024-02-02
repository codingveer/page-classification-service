import { FastifyRequest } from "fastify";
import axiosInstance from "../../utils/helpers/axiosInstance";
import { QueryType } from "./autoSuggest.type";
import { autoSuggestDataMapper } from "./autoSuggest.helpers";
import constructorIO from "../../utils/helpers/constructorInstance";

const autoSuggestHandler = async(req: FastifyRequest<{Querystring: QueryType}>) => {
    const response = await constructorIO.autocomplete.getAutocompleteResults(req.query.q)
    const searchSuggestions = response.sections["Search Suggestions"]
    // const response = await axiosInstance.get(`/autocomplete/${req.query.q}`);
    const formattedResponse = autoSuggestDataMapper(searchSuggestions)
    return formattedResponse
}

export default autoSuggestHandler