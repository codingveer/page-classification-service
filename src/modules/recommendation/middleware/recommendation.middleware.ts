import {
    DoneFuncWithErrOrRes,
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { IRecommendationRequestParams, IRecommendationRequestQS } from "../recommendation.type";

const podNameValidator = (
    req: FastifyRequest<{
        Querystring: IRecommendationRequestQS,
        Params: IRecommendationRequestParams
    }>,
    reply: FastifyReply,
    done: DoneFuncWithErrOrRes
) => {
    if (req?.params?.podName == null || req?.params?.podName?.trim() === "" || req?.params?.podName === "null") {
        reply.code(400).send({ message: "Pod name is missing." });
    }
    done()
};

export default podNameValidator;
