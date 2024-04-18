import {
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { SearchRequest } from "../search.type";


const validateSearchQuery = (
    req: FastifyRequest<{ Querystring: SearchRequest }>,
    reply: FastifyReply,
) => {
    if (!req?.query?.q) {
        reply.code(400).send({
            error: { message: "query parameter q is missing." }
        });
    }

    if (req.query.currentpage && (+req.query.currentpage === 0 || Number.isNaN(+req.query.currentpage))) {
        reply.code(400).send({
            error:
            {
                message: "query parameter currentpage should be a positive integer value"
            }
        });
    }
};

export default validateSearchQuery;