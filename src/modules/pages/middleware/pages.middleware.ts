import { FastifyRequest, FastifyReply } from 'fastify';
const DOMAINS = ['carparts.com', 'autopartswarehouse.com', 'jcwhitney.com']
function isValid(domain: string) {
    return DOMAINS.includes(domain);
}
export const uriValidation = async (req: FastifyRequest<{ 
    Querystring: FastifyRequest,
    Body?: { domain: string } 
}>, reply: FastifyReply) => {
    const { query, body } = req;
    
    if (!body?.domain && !query['domain']) {
        return reply.code(400).send({ message: "domain parameter is missing." });
    }

    if (!isValid(body?.domain) && !isValid(query['domain'])) {
        return reply.code(400).send({ message: "domain parameter is invalid." });
    }
    if (!req.query["uri"]) {
        return reply.code(400).send({message: 'Missing URI parameter'});
    }
}