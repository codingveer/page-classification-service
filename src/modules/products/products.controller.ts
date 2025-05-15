import { FastifyReply, FastifyRequest } from "fastify";
import productsHandler from "./products.service";
import { QueryType } from "./products.type";

const productsController = async (req: FastifyRequest<{ Querystring: QueryType }>, reply: FastifyReply) => {
    try {

        const response = await productsHandler(req.query);
        let productData = response
        if (!Array.isArray(response)) {
            productData = [response]
        }
        reply.code(200).send({ data: { products: productData } });
    } catch (error) {
        reply.code(500).send(error)
    }

}

export default productsController;