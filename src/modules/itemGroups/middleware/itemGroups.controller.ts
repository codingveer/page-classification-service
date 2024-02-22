import { IQuerystring } from "../itemGroups.type";
import { type DoneFuncWithErrOrRes, type FastifyReply, type FastifyRequest } from 'fastify'
const getAllItemsMiddleware = async (req: FastifyRequest<{Querystring: IQuerystring}>, reply: FastifyReply, done: DoneFuncWithErrOrRes) => {
    try {
        // code to implement further
        done()
    } catch (error) {
        reply.code(500).send({ error: error });
    }
    return;

}

export default getAllItemsMiddleware;
