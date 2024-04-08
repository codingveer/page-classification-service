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
        reply.code(400).send({ message: "query parameter q is missing." });
    }
};

export default validateSearchQuery;