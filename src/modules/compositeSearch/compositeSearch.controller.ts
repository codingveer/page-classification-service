import { FastifyReply, FastifyRequest } from "fastify";
import { SearchRequest } from "../search/search.type";
import SearchController from "./compositeSearch.service";
import { RedirectResponse, Response } from "./compositeSearch.type";

const searchController = async(
    req: FastifyRequest<{Querystring: SearchRequest}>, 
    reply: FastifyReply & {withData?: (result: Response | RedirectResponse ) => object}
) => {
    try {
        const controller = new SearchController()

        const searchResponse = await controller.search(req, reply)
        return reply.code(200).send(searchResponse);
    } catch(error) {
        return reply.code(500).send(error)
    }
}


export default searchController;