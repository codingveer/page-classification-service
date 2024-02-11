import {
    type DoneFuncWithErrOrRes,
    type FastifyReply,
    type FastifyRequest,
} from "fastify";
import { AllowedOpKeys, QueryType } from "../vehicle.types";

const vehicleMiddleware = (
    req: FastifyRequest<{ Querystring: QueryType }>,
    reply: FastifyReply,
    done: DoneFuncWithErrOrRes
) => {
    if (req.query.op === "") {
        reply.code(400).send({ message: "op query parameter is missing." });
    }
    
    if (!Object.values(AllowedOpKeys).includes(req.query.op as AllowedOpKeys)) {
        reply.code(400).send({ error: "Wrong input of op query parameter"})
    }

    done();
};

export default vehicleMiddleware;
