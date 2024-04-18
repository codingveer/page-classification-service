import { FastifyReply, FastifyRequest } from "fastify";
import ShippingOptions from "./shippingOptions.service";

const shippingOptionsController = async(req: FastifyRequest, reply: FastifyReply) => {
    try {
        const controller = new ShippingOptions()

        const response = await controller.getEstimatedDeliveryDates(req, reply)
        return reply.code(200).send(response);
    } catch(error) {
        return reply.code(500).send(error)
    }
}

const shippingOptionsInBatchController = async(req: FastifyRequest, reply: FastifyReply) => {
    try {
        const controller = new ShippingOptions()

        const response = await controller.getEstimatedDeliveryDatesInBatch(req, reply)
        return reply.code(200).send(response);
    } catch(error) {
        return reply.code(500).send(error)
    }
}


export {
    shippingOptionsController,
    shippingOptionsInBatchController
}