import {
    DoneFuncWithErrOrRes,
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { QueryType } from "../vehicle.types";

const vehicleMiddleware = async (
    _req: FastifyRequest<{ Querystring: QueryType }>,
    _reply: FastifyReply,
    done: DoneFuncWithErrOrRes
) => {
    if (_req.query.op === "") {
        _reply.code(400).send({ error: "op query parameter is missing." });
    }
  
    done();
};

export default vehicleMiddleware;
