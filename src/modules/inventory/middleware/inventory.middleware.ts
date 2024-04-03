import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { InventoryByIdBatchRequest, InventoryByIdRequest, InventoryBySkuBrandBatchRequest, InventoryBySkuBrandRequest } from '../inventory.type';

const isString = (obj: any): boolean => typeof obj === 'string' || obj instanceof String;

const isSkuBrandType = (obj: any): boolean => {
  return obj.hasOwnProperty('sku') && obj.hasOwnProperty('brand') &&
         isString(obj.sku) && isString(obj.brand) &&
         obj.sku.trim() !== '' && obj.brand.trim() !== '';
};

const isIntegerArray = (arr: any[]): boolean => {
  return Array.isArray(arr) && arr.every(item => Number.isInteger(Number(item)));
};

const isSkuBrandArray = (arr: any[]): boolean => {
  return Array.isArray(arr) && arr.every(item => isSkuBrandType(item));
};

export const byIdValidator = async (req: FastifyRequest<{ Params: InventoryByIdRequest }>, reply: FastifyReply) => {
  const { id } = req.params;
  
  if (!id ) {
    reply.code(400).send('Required parameter "id" is missing or invalid');
    return;
  }

  return;
};

export const bySkuBrandValidator = async (req: FastifyRequest<{ Params: InventoryBySkuBrandRequest }>, reply: FastifyReply) => {
  const { sku, brand } = req.params;

  if (!sku || !brand || !isString(sku) || !isString(brand) ||
      sku.trim() === '' || brand.trim() === '') {
    reply.code(400).send('Required parameters "sku" and "brand" are missing or invalid');
    return;
  }

  return;
};

export const byIdBatchValidator = async (req: FastifyRequest<{ Body: InventoryByIdBatchRequest }>, reply: FastifyReply) => {
  
  

  if (!req.body||!req.body.items || !isIntegerArray(req.body.items)) {
    reply.code(400).send('Required parameter "items" is missing or invalid');
    return;
  }

  return;
};

export const bySkuBrandBatchValidator = async (req: FastifyRequest<{ Body: InventoryBySkuBrandBatchRequest }>, reply: FastifyReply) => {
 
  if (!req.body||!req.body.items|| !isSkuBrandArray(req.body.items)) {
    reply.code(400).send('Required parameter "items" is missing or invalid');
    return;
  }

  return;
};