import { type FastifyReply, type FastifyRequest } from 'fastify'
import { IQuerystring,AllowedQueryKeys } from "../itemGroups.type";

const getAllItemsMiddleware = async (req: FastifyRequest<{Querystring: IQuerystring}>, reply: FastifyReply) => {
    try {
        console.log(req.query as AllowedQueryKeys)
        if(req.query.topLevel!="" && !req.query.hasOwnProperty("topLevel")){
            reply.code(500).send({ error: 'Invalid "op" query parameter...' });
        
        }
    } catch (error) {
        reply.code(500).send({ error: error });
    }
    return;

}

export default getAllItemsMiddleware;
