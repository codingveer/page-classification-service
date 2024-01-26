import { type DoneFuncWithErrOrRes, type FastifyReply, type FastifyRequest } from 'fastify'

const mySecondMiddleware = (_req: FastifyRequest, _reply: FastifyReply, done: DoneFuncWithErrOrRes): void => {
    console.log('second middleware')
    done()
}

export default mySecondMiddleware
