import { FastifyReply, FastifyRequest } from "fastify";
import productsHandler from "./products.service";
import { QueryType } from "./products.type";

const productsController = async (req: FastifyRequest<{ Querystring: QueryType }>, reply: FastifyReply) => {
    try {
        const response = await productsHandler(req.query)
        reply.code(200).send(response);
    } catch (error) {
        reply.code(500).send(error)
    }

}

export default productsController;