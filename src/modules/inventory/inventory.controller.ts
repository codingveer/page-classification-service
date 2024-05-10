import { FastifyReply, FastifyRequest } from "fastify";
import { SearchRequest } from "../search/search.type";
import Inventory from '../../utils/shared/Inventory';
import { InventoryByIdBatchRequest, InventoryByIdRequest, InventoryBySkuBrandBatchRequest, InventoryBySkuBrandRequest, InventoryResponse } from "./inventory.type";
const service = new Inventory()
/**
 * Function to get default option set.
 *
 * @param {Object} req
 * @param {Object} reply
 *
 * @return {Object} reply
 */
export const getInventoryById = async (
    req: FastifyRequest<{ Params: InventoryByIdRequest }>,
    reply: FastifyReply) => {
    try {
        const { id } = req.params;
        const result = await service.getInventoryById([id])
        const pickedData = result[id].map(({ product_id, stock, status, shipping_type }) => ({ productId: product_id, stock, status, shippingType: shipping_type }));
        reply.code(200).send({ data: pickedData });
    }
    catch (error) {
        reply.code(500).send(error);
    }
}

export const getInventoryBySkuBrand = async (
    req: FastifyRequest<{ Params: InventoryBySkuBrandRequest }>,
    reply: FastifyReply) => {
    try {
        const { sku, brand } = req.params;
        const result = await service.getInventoryBySkuBrand([{ sku, brand }]);
        reply.code(200).send({ data: result });
    } catch (error) {
        reply.code(500).send(error);
    }
}

export const getInventoryByIdBatch = async (
    req: FastifyRequest<{ Body: InventoryByIdBatchRequest }>,
    reply: FastifyReply) => {
    try {
        const { items } = req.body;
        const result = await service.getInventoryById(items);
        const allProducts = Object.values(result).flat(1)
        const pickedData = allProducts.map(({ product_id, stock, status, shipping_type }) => ({ productId: product_id, stock, status, shippingType: shipping_type }));
        reply.code(200).send({ data: pickedData });
    } catch (error) {
        reply.code(500).send(error);
    }
}

export const getInventoryBySkuBrandBatch = async (
    req: FastifyRequest<{ Body: InventoryBySkuBrandBatchRequest }>,
    reply: FastifyReply) => {
    try {
        const { items } = req.body;
        const result = await service.getInventoryBySkuBrand(items);

        reply.code(200).send({data:result});
    } catch (error) {
        reply.code(500).send(error);
    }
}

