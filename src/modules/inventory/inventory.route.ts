import { RouteOptions, type FastifyInstance } from "fastify";
import {
  byIdValidator,
  bySkuBrandValidator,
  byIdBatchValidator,
  bySkuBrandBatchValidator,
} from './middleware/inventory.middleware';
import { getInventoryById, getInventoryBySkuBrand, getInventoryByIdBatch, getInventoryBySkuBrandBatch } from './inventory.controller';
import { getInventoryByIdOptions, getInventoryBySkuBrandOptions, getInventoryByIdBatchOptions, getInventoryBySkuBrandBatchOptions } from "./inventory.options";

const InventoryRoute = (
  fastify: FastifyInstance,
  options: RouteOptions,
  done: () => void
): void => {
  fastify.get('/v1/inventory/byId/:id', getInventoryByIdOptions);
  fastify.get('/v1/inventory/bySkuBrand/:sku/:brand', getInventoryBySkuBrandOptions);
  fastify.post('/v1/inventory/byIdBatch', getInventoryByIdBatchOptions);
  fastify.post('/v1/inventory/bySkuBrandBatch', getInventoryBySkuBrandBatchOptions);
  done();
};

export default InventoryRoute;
