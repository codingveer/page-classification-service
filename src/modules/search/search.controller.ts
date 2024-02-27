import { FastifyReply, FastifyRequest } from "fastify";
import searchHandler from "./search.service";
import { SearchRequest } from "./search.type";
import SearchController from "../compositeSearch/compositeSearch.service";

const searchController = async(req: FastifyRequest<{Querystring: SearchRequest}>, reply: FastifyReply) => {
    try {
        // const controller = new SearchController()
        const domain = 'carparts.com'
        // const compositeController = await controller._aggregatedSearch(domain, req); 
        // debugger
        // console.log('call made', compositeController)
        // debugger
        const response = await searchHandler(req)
        // debugger
        // return response
        return reply.code(200).send(response);
    } catch(error) {
        // reply.code(500).send(error)
    }

}

export default searchController;