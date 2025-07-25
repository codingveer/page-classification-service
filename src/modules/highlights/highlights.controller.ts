import { FastifyReply, FastifyRequest } from "fastify";
import { httpStatusCodes, generateHighlightsCacheKey } from "./highlights.helper";
import { delCache, setCache } from "../../utils/helpers/redis/redis.service";

interface HighlightsRequestBody {
    sku: string;
    highlights: any;
}

interface HighlightsRequestParams {
    sku: string;
}

export const productHighlightsSetHandler = async (
    request: FastifyRequest<{ Body: HighlightsRequestBody }>,
    reply: FastifyReply
) => {
    try {
        const { sku, highlights } = request.body || {};
        if (!sku || !highlights) {
            return reply.status(400).send({
                success: false,
                message: "Bad Request. Invalid Payload",
            });
        }

        const key = generateHighlightsCacheKey(sku);
        const insert = await setCache(key, highlights);

        return reply.send({
            success: insert,
            message: request.body,
        });
    } catch (ex) {
        return reply
            .status(+httpStatusCodes.badRequestError.code)
            .send({
                success: false,
                message: httpStatusCodes.badRequestError.defaultMessage,
            });
    }
};

export const productHighlightsDeleteHandler = async (
    request: FastifyRequest<{ Params: HighlightsRequestParams }>,
    reply: FastifyReply
) => {
    try {
        const { sku } = request.params || {};
        if (!sku) {
            return reply.status(400).send({
                success: false,
                message: "Bad Request. Invalid Payload",
            });
        }

        const key = generateHighlightsCacheKey(sku);
        const delInfo = await delCache(key);

        return reply.send({
            success: true,
            message: {
                affectedRows: delInfo,
            },
        });
    } catch (ex) {
        return reply
            .status(+httpStatusCodes.badRequestError.code)
            .send({
                success: false,
                message: httpStatusCodes.badRequestError.defaultMessage,
            });
    }
};