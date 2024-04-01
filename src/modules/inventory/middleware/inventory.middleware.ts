import Validator from 'validatorjs';
import {
  type DoneFuncWithErrOrRes,
  type FastifyReply,
  type FastifyRequest,
} from "fastify";
import { InventoryByIdBatchRequest, InventoryByIdRequest, InventoryBySkuBrandBatchRequest, InventoryBySkuBrandRequest } from "../inventory.type";

Validator.register(
  'string-array',
  arr => Array.isArray(arr) && !arr.find(item => !isString(item)),
);
Validator.register(
  'integer-array',
  arr => Array.isArray(arr) && !arr.find(item => !Number.isInteger(Number(item))),
);
Validator.register(
  'sku-brand-array',
  arr => Array.isArray(arr) && !arr.find(item => !isSkuBrandType(item)),
);

const isString = obj => obj instanceof String || typeof obj === 'string';
const isSkuBrandType = (obj) => {
  const validation = new Validator(obj, {
    sku: 'required|string',
    brand: 'required|string',
  }); 

  return validation.passes();
};
export const byIdValidator= async (
  req: FastifyRequest<{ Params: InventoryByIdRequest }>,
  reply: FastifyReply,done: DoneFuncWithErrOrRes)=> {
    const validation = new Validator(req.params, {
      id: 'required|integer',
    });
  
    if (validation.fails()) {
      reply.code(400).send(
        `Required parameters are missing or invalid: ${Object.getOwnPropertyNames(
          validation.errors.all(),
        ).join(', ')}`
      );
    }
  
    done();
}

export const bySkuBrandValidator = async (
  req: FastifyRequest<{ Params: InventoryBySkuBrandRequest }>,
  reply: FastifyReply,done: DoneFuncWithErrOrRes)=> {
    const validation = new Validator(req.params, {
      sku: 'required|string',
      brand: 'required|string',
    });
  
    if (validation.fails()||req.params.sku==''||req.params.brand=='') {
      reply.code(400).send(
        `Required parameters are missing or invalid: ${Object.getOwnPropertyNames(
          validation.errors.all(),
        ).join(', ')}`
      );
    }
    done();
}

export const byIdBatchValidator= async (
  req: FastifyRequest<{ Body: InventoryByIdBatchRequest }>,
  reply: FastifyReply,done:DoneFuncWithErrOrRes)=>{
    try {
  
      const validation = req.body.items?new Validator(req.body, {
        items: 'required|integer-array',
      }):reply.code(400).send(
        `Required parameters are missing or invalid: ${Object.getOwnPropertyNames(
          Validator.errors.all(),
        ).join(', ')}`
      );;
  
      if (validation.fails()||!req.body) {
        throw validation;
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
  
      reply.code(400).send(
        `Required parameters are missing or invalid: ${Object.getOwnPropertyNames(
          Validator.errors.all(),
        ).join(', ')}`
      );
    }
  
   done()
}

 export const  bySkuBrandBatchValidator = async (
  req: FastifyRequest<{ Body: InventoryBySkuBrandBatchRequest }>,
  reply: FastifyReply,done:DoneFuncWithErrOrRes)=>{
    try {
      const validation = new Validator(req.body, {
        items: 'required|sku-brand-array',
      });
  
      if (validation.fails()) {
        throw validation;
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
  
      reply.code(400).send(
        `Required parameters are missing or invalid: ${Object.getOwnPropertyNames(
          Validator.errors.all(),
        ).join(', ')}`
      );
    }
  
   done()
}
