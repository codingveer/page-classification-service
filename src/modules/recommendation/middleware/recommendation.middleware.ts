import {
    type DoneFuncWithErrOrRes,
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { IRecommendationRequestQS } from "../recommendation.type";

const queryStringValidator = (
    req: FastifyRequest<{ Querystring: IRecommendationRequestQS }>,
    reply: FastifyReply,
    done: DoneFuncWithErrOrRes
) => {
    if (!req.query.strategy || req.query.strategy === "") {
        reply.code(400).send({ message: "strategy query parameter is missing." });
    }

    done();
};

export default queryStringValidator;
