import { FastifyRequest, FastifyReply } from 'fastify';

export const uriValiadtion = async (req: FastifyRequest<{ 
    Querystring: FastifyRequest,
}>, reply: FastifyReply) => {
    const { query } = req;
    
    if (!query?.["sku"]) {
        return reply.code(400).send({ message: "Sku parameter is missing" });
    }
}