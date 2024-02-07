
import { FastifyReply, FastifyRequest } from "fastify";
import searchHandler from "./search.service";
import { IQuerystring } from "./search.type";

const searchController = async(req: FastifyRequest<{Querystring: IQuerystring}>, reply: FastifyReply) => {
    try {
        const response = await searchHandler(req)
        reply.code(200).send({products: response});
    } catch(error) {
        reply.code(500).send(error)
    }

}

export default searchController;