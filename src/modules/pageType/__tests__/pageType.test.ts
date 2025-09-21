import { type FastifyInstance } from 'fastify';
import basicPageTypeTests from './basic-pageType.test';
import complexPageTypeTests from './complex-pageType.test';
import skuPageTypeTests from './sku-pageType.test';
import edgeCasePageTypeTests from './edge-case-pageType.test';

/**
 * Main PageType test suite
 * Orchestrates all PageType test categories
 */
const pageTypeTests = async (app: FastifyInstance): Promise<void> => {
    // Run basic pageType tests (single parameters)
    await basicPageTypeTests(app);

    // Run complex pageType tests (multi-parameters)
    await complexPageTypeTests(app);

    // Run SKU-related pageType tests
    await skuPageTypeTests(app);

    // Run edge case tests
    await edgeCasePageTypeTests(app);
};

export default pageTypeTests;