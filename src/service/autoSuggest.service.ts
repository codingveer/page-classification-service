import { FastifyRequest } from "fastify";
import axiosInstance from "../helpers/axiosInstance";
import { QueryType } from "../types/autoSuggestTypes";
import autoSuggestDataMapper from "../helpers/autosuggestDataMapper";

const autoSuggestHandler = async(req: FastifyRequest<{Querystring: QueryType}>) => {
    const response = await axiosInstance.get(`/autocomplete/${req.query.q}`);
    const formattedResponse = autoSuggestDataMapper(response.data)
    return formattedResponse
}

export default autoSuggestHandler