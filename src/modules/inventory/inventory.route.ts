import { RouteOptions, type FastifyInstance } from "fastify";
import { getInventoryByIdOptions, getInventoryBySkuBrandOptions, getInventoryByIdBatchOptions, getInventoryBySkuBrandBatchOptions } from "./inventory.options";

const InventoryRoute = (
    fastify: FastifyInstance,
    options: RouteOptions,
    done: () => void
): void => {
    fastify.get('/v2/inventory/byId/:id', getInventoryByIdOptions);
    fastify.get('/v2/inventory/bySkuBrand/:sku/:brand', getInventoryBySkuBrandOptions);
    fastify.post('/v2/inventory/byIdBatch', getInventoryByIdBatchOptions);
    fastify.post('/v2/inventory/bySkuBrandBatch', getInventoryBySkuBrandBatchOptions);
    done();
};

export default InventoryRoute;
