import status from 'http-status-codes';
import Validator from 'validatorjs';
import { InventoryError } from '../../../utils/shared/errors/classes/api';

const isString = obj => obj instanceof String || typeof obj === 'string';
const isSkuBrandType = (obj) => {
  const validation = new Validator(obj, {
    sku: 'required|string',
    brand: 'required|string',
  }); 

  return validation.passes();
};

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

// Add custom response methods
export const byIdValidator = (req, res, next) => {
  const validation = new Validator(req.params, {
    id: 'required|integer',
  });

  if (validation.fails()) {
    throw new InventoryError(
      status.BAD_REQUEST,
      `Required parameters are missing or invalid: ${Object.getOwnPropertyNames(
        validation.errors.all(),
      ).join(', ')}`,
      {},
      {},
    );
  }

  return next();
};

export const bySkuBrandValidator = (req, res, next) => {
  const validation = new Validator(req.params, {
    sku: 'required|string',
    brand: 'required|string',
  });

  if (validation.fails()) {
    throw new InventoryError(
      status.BAD_REQUEST,
      `Required parameters are missing or invalid: ${Object.getOwnPropertyNames(
        validation.errors.all(),
      ).join(', ')}`,
      {},
      {},
    );
  }

  return next();
};

export const byIdBatchValidator = (req, res, next) => {
  try {
    const validation = new Validator(req.body, {
      items: 'required|integer-array',
    });

    if (validation.fails()) {
      throw validation;
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new InventoryError(
      status.BAD_REQUEST,
      `Required parameters are missing or invalid: ${Object.getOwnPropertyNames(
        error.errors.all(),
      ).join(', ')}`,
      {},
      {},
    );
  }

  return next();
};

export const bySkuBrandBatchValidator = (req, res, next) => {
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

    throw new InventoryError(
      status.BAD_REQUEST,
      `Required parameters are missing or invalid: ${Object.getOwnPropertyNames(
        error.errors.all(),
      ).join(', ')}`,
      {},
      {},
    );
  }

  return next();
};
