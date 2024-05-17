import { DoneFuncWithErrOrRes, FastifyReply, FastifyRequest } from "fastify"
import response from "../../../utils/shared/response"
import preloadMiddleware from "../../../utils/shared/preload"

const compositeNavigationMiddleware = (request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes) => {
    response(request, reply)
    preloadMiddleware(request, reply)
    done()
}

export default compositeNavigationMiddleware