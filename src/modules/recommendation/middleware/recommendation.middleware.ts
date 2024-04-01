import {
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { IRecommendationRequestParams, IRecommendationRequestQS } from "../recommendation.type";

const podNameValidator = (
    req: FastifyRequest<{ 
        Querystring: IRecommendationRequestQS, 
        Params: IRecommendationRequestParams
    }>,
    reply: FastifyReply
) => {
    if (!req.params.podName || req.params.podName === "") {
        reply.code(400).send({ message: "Pod name is missing." });
    }

};

export default podNameValidator;
