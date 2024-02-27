import { FastifyReply, FastifyRequest } from "fastify";
import { SearchRequest } from "../search/search.type";
import SearchController from "./compositeSearch.service";

const searchController = async(req: FastifyRequest<{Querystring: SearchRequest}>, reply: FastifyReply) => {
    try {
        const controller = new SearchController()

        const compositeController = await controller.search(req, reply)
        reply.code(200).send(compositeController);
    } catch(error) {
        reply.code(500).send(error)
    }

}


export default searchController;