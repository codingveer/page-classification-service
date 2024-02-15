
import { FastifyReply, FastifyRequest } from "fastify";
import seoHandler from "./seo.service";
import { ISeoRequest } from "./seo.type";

/**
 * 
 * @param req 
 * @param reply 
 */
const seoController = async (req: FastifyRequest<{ Querystring: ISeoRequest }>, reply: FastifyReply) => {
    try {
        const response = await seoHandler(req)
        reply.code(200).send(response);
    } catch (error) {
        reply.code(500).send(error)
    }
}

export default seoController;