import { FastifyReply, FastifyRequest } from "fastify";
import DirectoryController from "./compositeSeo.service";
import { ISeoRequest } from "../seo/seo.type";

type ControllerMethod = DirectoryController['parts'] | DirectoryController['brands'] | DirectoryController['makes'];

const handleSeoController = async (
    method: keyof DirectoryController,
    req: FastifyRequest<{ Querystring: ISeoRequest }>,
    reply: FastifyReply
) => {
    try {
        const controller = new DirectoryController();
        const seoMethod = controller[method]
        if (typeof seoMethod !== 'string' && typeof seoMethod !== 'object') {
            const compositeController = await (controller[method] as ControllerMethod)(req, reply);
            reply.code(200).send(compositeController);
        } else {
            reply.code(400).send('Invalid method');
        }
    } catch (error) {
        reply.code(500).send(error);
    }
};

export const seoBrandsController = async (
    req: FastifyRequest<{ Querystring: ISeoRequest }>,
    reply: FastifyReply
) => {
    await handleSeoController("brands", req, reply);
};

export const seoMakesController = async (
    req: FastifyRequest<{ Querystring: ISeoRequest }>,
    reply: FastifyReply
) => {
    await handleSeoController("makes", req, reply);
};

export const seoPartsController = async (
    req: FastifyRequest<{ Querystring: ISeoRequest }>,
    reply: FastifyReply
) => {
    await handleSeoController("parts", req, reply);
};
