import { type DoneFuncWithErrOrRes, type FastifyReply, type FastifyRequest } from 'fastify'
import { AllowedSeoOpTypes, ISeoRequest } from '../seo.type'

const seoMiddleware = (
    req: FastifyRequest<{ Querystring: ISeoRequest }>,
    reply: FastifyReply,
    done: DoneFuncWithErrOrRes): void => {

    if (req.query.op === "" && !Object.values(AllowedSeoOpTypes)?.includes(req.query.op as AllowedSeoOpTypes)) {
        reply.code(500).send({ error: 'Invalid "op" query parameter...' });
    }
    
    done()
}

export default seoMiddleware
