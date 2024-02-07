import { type DoneFuncWithErrOrRes, type FastifyReply, type FastifyRequest } from 'fastify'
import {OpTypes, ISeoRequest} from '../seo.type'

const seoMiddleware = (_req: FastifyRequest<{Querystring: ISeoRequest}>, _reply: FastifyReply, done: DoneFuncWithErrOrRes): void => {    
    if(_req?.query?.op === "" && !Object.values(OpTypes)?.includes(_req.query.op as OpTypes)) {
        _reply.code(500).send({ error: 'Invalid "op" query parameter...' });
    }
    console.log("Valid op..")
    done()
}

export default seoMiddleware
