import { FastifyRequest, FastifyReply, FastifyPluginCallback } from 'fastify';

interface PdpQuery {
    op?: string;
    productIds?: string;
    sku?: string;
    brand?: string;
    skus?: string;
}

const pdpValidator: FastifyPluginCallback = (fastify, options, done) => {
    fastify.addHook('preHandler', async (request: FastifyRequest<{ Querystring: PdpQuery }>, reply: FastifyReply) => {
        const { op = '' } = request.query;

        if (!op) {
            return reply.status(400).send({
                message: 'Bad Request - op is missing!!',
            });
        }

        if (request.query.hasOwnProperty('productIds') && typeof request.query.productIds === 'string') {
            request.query.productIds = request.query.productIds.replace(/'/g, '"');
        }

        if (op === 'getProductDetails') {
            const { sku, brand } = request.query;

            if (!sku) {
                return reply.status(400).send({
                    message: 'Bad Request - sku is missing!!',
                });
            }
            if (!brand) {
                return reply.status(400).send({
                    message: 'Bad Request - brand is missing!!',
                });
            }
        } else if (op === 'getMultipleProducts') {
            const { productIds = '[]', skus = '[]' } = request.query;

            try {
                if (productIds && typeof productIds === 'string') {
                    const parsedProductIds = JSON.parse(productIds);
                    request.query.productIds = Array.isArray(parsedProductIds) ? JSON.stringify(parsedProductIds) : '[]';
                }
                if (skus && typeof skus === 'string') {
                    const parsedSkus = JSON.parse(skus);
                    request.query.skus = Array.isArray(parsedSkus) ? JSON.stringify(parsedSkus) : '[]';
                }

                const productIdsArray = request.query.productIds ? JSON.parse(request.query.productIds) : [];
                const skusArray = request.query.skus ? JSON.parse(request.query.skus) : [];

                if (productIdsArray.length === 0 && skusArray.length === 0) {
                    return reply.status(400).send({
                        message:
                            "Bad Request - Both productId list and sku list are missing!! Pass either 'productIds' or 'skus' query parameter!",
                    });
                }
            } catch (error) {
                return reply.status(400).send({
                    message: 'Bad Request - Invalid JSON format for productIds or skus.',
                });
            }
        } else {
            return reply.status(400).send({
                message: 'Bad Request - invalid op!!',
            });
        }
    });

    done();
};

export default pdpValidator;