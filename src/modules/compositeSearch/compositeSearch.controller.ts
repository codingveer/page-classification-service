import { FastifyReply, FastifyRequest } from "fastify";
import { SearchRequest } from "../search/search.type";
import SearchController from "../search/search.composite.controller";

const searchController = async(req: FastifyRequest<{Querystring: SearchRequest}>, reply: FastifyReply) => {
    try {
        const controller = new SearchController()
        const domain = 'carparts.com'
        // const value = controller.search.bind(controller)
        
        // console.log('call made', controller.search.bind(controller))
        const compositeController = await controller.search(req, reply)
        // debugger
        console.log('call made', compositeController)
        reply.code(200).send(compositeController);
    } catch(error) {
        reply.code(500).send(error)
    }

}


export default searchController;