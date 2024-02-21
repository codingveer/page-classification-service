import { type FastifyReply, type FastifyRequest } from 'fastify'
import { IQuerystring } from "../itemGroups.type";
import constructorIO from "../../../utils/helpers/constructorInstance";

const getAllItemsMiddleware = async (req: FastifyRequest<{Querystring: IQuerystring}>, reply: FastifyReply) => {
    try {
        if(!req.query.topLevel){
            const constructorData = await constructorIO.browse.getBrowseGroups({
            });
            return constructorData;
        }
    } catch (error) {
        reply.code(500).send({ error: error });
    }
    return;

}

export default getAllItemsMiddleware;
