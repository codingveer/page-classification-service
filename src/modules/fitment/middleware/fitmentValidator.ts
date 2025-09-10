import { FastifyRequest, FastifyReply } from 'fastify';

export const uriValiadtion = (req: FastifyRequest<{ 
    Querystring: FastifyRequest,
}>, reply: FastifyReply, done) => {
    const { query } = req;
    
    if (!query?.["sku"]) {
        return reply.code(400).send({ message: "Sku parameter is missing" });
    }

    done();
}