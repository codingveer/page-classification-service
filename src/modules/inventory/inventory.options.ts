import {
    byIdValidator,
    bySkuBrandValidator,
    byIdBatchValidator,
    bySkuBrandBatchValidator,
} from './middleware/inventory.middleware';
import {
    getInventoryById,
    getInventoryBySkuBrand,
    getInventoryByIdBatch,
    getInventoryBySkuBrandBatch
} from './inventory.controller';
import {byId,byIdBatch,bySkuBrand,bySkuBrandBatch}from './inventory.schema'
export const getInventoryByIdOptions = {
    schema:byId,
    preHandler: byIdValidator,
    handler: getInventoryById
}

export const getInventoryBySkuBrandOptions = {
    schema:bySkuBrand,
    preHandler: bySkuBrandValidator,
    handler: getInventoryBySkuBrand
}

export const getInventoryByIdBatchOptions = {
    schema:byIdBatch,
    preHandler: byIdBatchValidator,
    handler: getInventoryByIdBatch
}

export const getInventoryBySkuBrandBatchOptions = {
    schema:bySkuBrandBatch,
    preHandler: bySkuBrandBatchValidator,
    handler: getInventoryBySkuBrandBatch
}

