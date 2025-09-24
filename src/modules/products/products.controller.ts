import { FastifyReply, FastifyRequest } from "fastify";
import productsHandler from "./products.service";
import { QueryType } from "./products.type";

const ProductsController = async (req: FastifyRequest<{ Querystring: QueryType }>, reply: FastifyReply) => {
    try {
        const response = await productsHandler(req.query);
        return reply.code(200).send(response);
    } catch (error) {
        return reply.code(500).send({ error: "Internal server error" });
    }
};

export default ProductsController;