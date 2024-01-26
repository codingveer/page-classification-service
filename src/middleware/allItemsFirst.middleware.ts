import { type DoneFuncWithErrOrRes, type FastifyReply, type FastifyRequest } from 'fastify'

const myFirstMiddleware = (_req: FastifyRequest, _reply: FastifyReply, done: DoneFuncWithErrOrRes): void => {
    console.log('First middleware')
    done()
}

export default myFirstMiddleware
