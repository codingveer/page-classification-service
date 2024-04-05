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

export const getInventoryByIdOptions = {
    preHandler: byIdValidator,
    handler: getInventoryById
}

export const getInventoryBySkuBrandOptions = {
    preHandler: bySkuBrandValidator,
    handler: getInventoryBySkuBrand
}

export const getInventoryByIdBatchOptions = {
    preHandler: byIdBatchValidator,
    handler: getInventoryByIdBatch
}

export const getInventoryBySkuBrandBatchOptions = {
    preHandler: bySkuBrandBatchValidator,
    handler: getInventoryBySkuBrandBatch
}

