import { FastifyRequest } from "fastify";
import axiosInstance from "../../utils/helpers/axiosInstance";
import { QueryType } from "./autoSuggest.type";
import { autoSuggestDataMapper } from "./autoSuggest.helpers";

const autoSuggestHandler = async(req: FastifyRequest<{Querystring: QueryType}>) => {
    const response = await axiosInstance.get(`/autocomplete/${req.query.q}`);
    const formattedResponse = autoSuggestDataMapper(response.data.sections["Search Suggestions"])
    return formattedResponse
}

export default autoSuggestHandler