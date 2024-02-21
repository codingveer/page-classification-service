import { type FastifyRequest } from 'fastify'
import { type FastifyReply } from 'fastify/types/reply'
import { IQuerystring } from "./itemGroups.type";
//import { type RequestBody, type RequestParam } from './itemGroups.type'
import {browsGroupsHandler} from './itemGroups.service'

// function getAllItems async(req: FastifyRequest, reply: FastifyReply): void {
//     try {
//         const response = await browsGroupsHandler(req)
//         reply.code(200).send({suggestion: response});
//     } catch(error) {
//         reply.code(500).send(error)
//     }

// }
const browseGroupsContoller = async(req: FastifyRequest<{Querystring: IQuerystring}>, reply: FastifyReply) => {
    try {
        const response = await browsGroupsHandler(req)
        reply.code(200).send({data:response});
    } catch(error) {
        reply.code(500).send(error)
    }


}

const browseTopLevelContoller = async(req: FastifyRequest<{Querystring: IQuerystring}>, reply: FastifyReply) => {
    try {
        const response = await browsGroupsHandler(req)
        reply.code(200).send(response);
    } catch(error) {
        reply.code(500).send(error)
    }


}
export { browseGroupsContoller,browseTopLevelContoller
};