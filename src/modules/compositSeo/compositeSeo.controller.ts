import { FastifyReply, FastifyRequest } from "fastify";
import { SearchRequest } from "../search/search.type";
import DirectoryController from "./compositeSeo.service";

const controller = new DirectoryController();

const handleSeoController = async (
    method: keyof DirectoryController,
    req: FastifyRequest<{ Querystring: SearchRequest }>,
    reply: FastifyReply
) => {
    try {
        const seoMethod = controller[method]
        if (typeof seoMethod !== 'string' && typeof seoMethod !== 'object') {
            const compositeController = await seoMethod(req, reply);
            reply.code(200).send(compositeController);
        } else {
            reply.code(400).send('Invalid method');
        }
    } catch (error) {
        reply.code(500).send(error);
    }
};

export const seoBrandsController = async (
    req: FastifyRequest<{ Querystring: SearchRequest }>,
    reply: FastifyReply
) => {
    await handleSeoController("brands", req, reply);
};

export const seoMakesController = async (
    req: FastifyRequest<{ Querystring: SearchRequest }>,
    reply: FastifyReply
) => {
    await handleSeoController("makes", req, reply);
};

export const seoPartsController = async (
    req: FastifyRequest<{ Querystring: SearchRequest }>,
    reply: FastifyReply
) => {
    await handleSeoController("parts", req, reply);
};
