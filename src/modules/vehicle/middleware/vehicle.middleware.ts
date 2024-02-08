import {
    type DoneFuncWithErrOrRes,
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { QueryType } from "../vehicle.types";

const vehicleMiddleware = (
    req: FastifyRequest<{ Querystring: QueryType }>,
    reply: FastifyReply,
    done: DoneFuncWithErrOrRes
) => {
    if (req.query.op === "") {
        reply.code(400).send({ error: "op query parameter is missing." });
    }

    done();
};

export default vehicleMiddleware;
