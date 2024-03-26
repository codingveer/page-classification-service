
import { FastifyReply, FastifyRequest } from "fastify";
import recommendationHandler from "./recommendation.service";
import { IRecommendationRequestParams, IRecommendationRequestQS } from "./recommendation.type";

const recommendationController = async (
    req: FastifyRequest<{
        Querystring: IRecommendationRequestQS,
        Params: IRecommendationRequestParams
    }>,
    reply: FastifyReply
) => {
    try {
        const response = await recommendationHandler(req);
        reply.code(200).send(response);
    } catch (error) {
        reply.log.debug('Debug level of logging')
        reply.log.debug(error)
        reply.code(500).send(error)
    }
}

export default recommendationController;