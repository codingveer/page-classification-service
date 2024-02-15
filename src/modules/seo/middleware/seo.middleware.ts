import { type DoneFuncWithErrOrRes, type FastifyReply, type FastifyRequest } from 'fastify'
import { AllowedSeoOpTypes, ISeoRequest } from '../seo.type'

/**
 * 
 * @param req 
 * @param reply 
 * @param done 
 */
const seoValidator = (
    req: FastifyRequest<{ Querystring: ISeoRequest }>,
    reply: FastifyReply,
    done: DoneFuncWithErrOrRes): void => {

    if (req.query.op === "" || !Object.values(AllowedSeoOpTypes)?.includes(req.query.op as AllowedSeoOpTypes)) {
        reply.code(400).send({ message: 'Bad Request - invalid op!!' });
    }

    done()
}

export default seoValidator;
