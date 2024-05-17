import response from "../../response";
import preloadMiddleware from "../../preload";
import { FastifyRequest } from "fastify/types/request";
import { FastifyReply } from "fastify/types/reply";
import { DoneFuncWithErrOrRes } from "fastify";

const preHandlers = (request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes) => {
    response(request, reply)
    preloadMiddleware(request, reply)
    done()
}

export default preHandlers