import { FastifyRequest, FastifyReply } from 'fastify';

export const uriValidation = (req: FastifyRequest<{ 
    Querystring: any,
}>, reply: FastifyReply, done) => {
    const { query } = req;
    
    if (!query?.["sku"]) {
        return reply.code(400).send({ message: "Sku parameter is missing" });
    }

    // Validation passed, continue to next handler
    done();
}