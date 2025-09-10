import { FastifyReply, FastifyRequest } from "fastify";
import fitmentsHandler from "./fitment.service";
import { QueryType } from "./fitment.type";

const fitmentsController = async (req: FastifyRequest<{ Querystring: QueryType }>, reply: FastifyReply) => {
    try {
        const response = await fitmentsHandler(req.query)
        response["isPASresponse"] = true;
        return reply.code(200).send({ data: response });
    } catch (error) {
        return reply.code(500).send(error)
    }

}

export default fitmentsController;