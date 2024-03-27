import { FastifyReply, FastifyRequest } from "fastify";
import yearsService from "./years.service";

const yearsController = async (req: FastifyRequest, reply: FastifyReply) => {
    try {
        const controller = new yearsService()

        const compositeController = await controller.search(req, reply)
        reply.code(200).send(compositeController);
    } catch (error) {
        reply.code(500).send(error)
    }

}


export default yearsController;