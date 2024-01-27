import { FastifyReply, FastifyRequest } from "fastify";
import autoSuggestHandler from "./autoSuggest.service";
import { QueryType } from "./autoSuggest.type";

const autoSuggestionController = async(req: FastifyRequest<{Querystring: QueryType}>, reply: FastifyReply) => {
    const response = await autoSuggestHandler(req)
    reply.code(200).send({suggestion: response});
}

export default autoSuggestionController;