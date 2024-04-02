import {
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { SearchRequest } from '../../search/search.type';

const DOMAINS = ['carparts.com', 'autopartswarehouse.com', 'jcwhitney.com']

function isValid(domain: string) {
    return DOMAINS.includes(domain);
}

const searchValidator = (
    req: FastifyRequest<{ 
        Querystring: SearchRequest,
        Body?: { domain: string } 
    }>,
    reply: FastifyReply,) => {
    const { query, body } = req;

    if (!req?.query?.q) {
        reply.code(400).send({ message: "query parameter q is missing." });
    }

    if (!body?.domain && !query.domain) {
        return reply.code(400).send({ message: "domain parameter is missing." });
    }

    if (!isValid(body?.domain) && !isValid(query.domain)) {
        return reply.code(400).send({ message: "domain parameter is invalid." });
    }
};

export default searchValidator;




