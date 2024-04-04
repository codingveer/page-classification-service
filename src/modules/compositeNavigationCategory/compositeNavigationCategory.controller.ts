import { FastifyReply, FastifyRequest } from "fastify";
import { SearchRequest } from "../search/search.type";
import NavigationController from "./compositeNavigationCategory.service";

const navigationController = async(req: FastifyRequest<{Querystring: SearchRequest}>, reply: FastifyReply) => {
    try {
        const controller = new NavigationController()

        const compositeController = await controller.navCategories(req, reply)
        reply.code(200).send(compositeController);
    } catch(error) {
        reply.code(500).send(error)
    }

}


export default navigationController;