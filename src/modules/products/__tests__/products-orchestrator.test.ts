import { type FastifyInstance } from 'fastify';
import basicProductsTests from './basic-products.test';
import kitProductsTests from './kit-products.test';
import fieldValidationTests from './field-validation.test';

/**
 * Main Products test suite orchestrator
 * Coordinates all Products API test categories
 */
const pdpTests = async (app: FastifyInstance): Promise<void> => {
    // Run basic products API tests
    await basicProductsTests(app);

    // Run kit/component products tests
    await kitProductsTests(app);

    // Run field validation tests
    await fieldValidationTests(app);
};

export default pdpTests;