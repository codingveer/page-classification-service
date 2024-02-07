import { type FastifyRequest } from "fastify";
import { type FastifyReply } from "fastify/types/reply";
import { QueryType } from "./vehicle.types";
import vehicleHandler from "./vehicle.service";

const getVehicle = async (
    req: FastifyRequest<{ Querystring: QueryType }>,
    reply: FastifyReply
) => {
    try {
        const data = await vehicleHandler(req);
        return reply.code(200).send(data);

    } catch (error) {
        return reply.code(500).send(error)
    }
};

export { getVehicle };
