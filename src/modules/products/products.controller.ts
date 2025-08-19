import { FastifyReply, FastifyRequest } from "fastify";
import productsHandler from "./products.service";
import { QueryType } from "./products.type";
import { PdpQuery } from "./middleware/pdpValidator";

const productsController = async (req: FastifyRequest<{ Querystring: PdpQuery }>, reply: FastifyReply) => {
    try {

        const response = await productsHandler(req.query);
        let productData = response
        if (!Array.isArray(response)) {
            productData = [response]
        }
        const duration = performance.now() - (req as any).performance.startTime;
        return reply.code(200).send({ data: { products: productData, responseTime: `${duration.toFixed(2)}ms`  } });
    } catch (error) {
        return reply.code(500).send(error)
    }

}

export default productsController;