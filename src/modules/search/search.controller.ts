import { FastifyReply, FastifyRequest } from "fastify";
import searchHandler from "./search.service";
import { SearchRequest } from "./search.type";

const searchController = async(req: FastifyRequest<{Querystring: SearchRequest}>, reply: FastifyReply) => {
    try {

        const response = await searchHandler(req)  
        return reply.code(200).send({data: { products: response } });
    } catch(error) {
        return reply.code(500).send(error)
    }

}

export default searchController;