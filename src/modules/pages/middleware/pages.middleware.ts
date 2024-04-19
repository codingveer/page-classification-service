import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
export const UriValiadtion = async (req: FastifyRequest, reply: FastifyReply) => {
    if (req.query["uri"].isEmpty()) {
        return reply.code(400).send('Missing URI parameter');
    }
}