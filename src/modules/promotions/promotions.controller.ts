import { FastifyReply, FastifyRequest } from "fastify";
import { SearchRequest } from "../search/search.type";
import { RedirectResponse, Response } from "../compositeSearch/compositeSearch.type";
import promotionsHandler from "./promotions.service";

const prmotionsController = async(
    req: FastifyRequest<{Querystring: SearchRequest}>, 
    reply: FastifyReply & {withData?: (result: Response | RedirectResponse ) => object}
) => {
    try {
        const controller = new promotionsHandler()

        const searchResponse = await controller.search(req, reply)
        return reply.code(200).send(searchResponse);
    } catch(error) {
        return reply.code(500).send(error)
    }
}


export default prmotionsController;