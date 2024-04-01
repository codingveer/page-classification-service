import { Router } from 'express';
import { addAsync } from '@awaitjs/express';
import {
  byIdValidator,
  bySkuBrandValidator,
  byIdBatchValidator,
  bySkuBrandBatchValidator,
} from '../../../middlewares/api/inventory-validator';
import InventoryController from '../../../controllers/api/v1/InventoryController';

const routes = addAsync(Router());
const controller = new InventoryController();

routes.getAsync('/byId/:id', byIdValidator, controller.getInventoryById.bind(controller));
routes.getAsync(
  '/bySkuBrand/:sku/:brand',
  bySkuBrandValidator,
  controller.getInventoryBySkuBrand.bind(controller),
);

routes.postAsync('/byIdBatch', byIdBatchValidator, controller.getInventoryByIdBatch.bind(controller));
routes.postAsync('/bySkuBrandBatch',
  bySkuBrandBatchValidator,
  controller.getInventoryBySkuBrandBatch.bind(controller));

export default routes;
