
import { FastifyReply, FastifyRequest } from "fastify";
import recommendationHandler from "./recommendation.service";

const recommendationController = async (req: FastifyRequest<{ Querystring: {} }>, reply: FastifyReply) => {
    try {
        const response = await recommendationHandler(req)
        reply.code(200).send(response);
    } catch (error) {
        reply.code(500).send(error)
    }
}

export default recommendationController;