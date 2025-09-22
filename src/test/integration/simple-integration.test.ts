/**
 * Simple Integration Tests
 * Tests the in-memory database setup without full app initialization
 */

import { configDotenv } from 'dotenv';
const envFile = `.env.${process.env.NODE_ENV ?? 'test'}`;
configDotenv({ path: envFile });

import tap from 'tap';
import { 
    setupInMemoryDatabase, 
    teardownInMemoryDatabase, 
    isDatabaseConnected,
    clearDatabase 
} from '../setup/in-memory-db';
import { seedTestData, cleanupTestData } from '../setup/test-data-seeder';
import { getProductModel } from '../../database/models';

/**
 * Simple Database Integration Tests
 * Tests in-memory database functionality without full app
 */
tap.test('Simple Database Integration Tests', async (t) => {
    t.setTimeout(120000); // 2 minutes timeout

    try {
        console.log('🚀 Setting up in-memory database...');
        const mongoUri = await setupInMemoryDatabase();
        
        console.log('✅ Database setup complete');
        t.ok(mongoUri, 'Should have MongoDB URI');
        t.ok(mongoUri.includes('127.0.0.1'), 'Should be local connection');
        t.ok(isDatabaseConnected(), 'Should be connected to database');

        // Test database operations
        console.log('🧪 Testing database operations...');
        
        // Seed test data
        await seedTestData();
        console.log('✅ Test data seeded');

        // Test product model
        const ProductModel = getProductModel();
        t.ok(ProductModel, 'Should have Product model');

        // Test querying products
        const products = await ProductModel.find({ sku: { $regex: /^TEST/ } });
        t.ok(Array.isArray(products), 'Should return array of products');
        t.ok(products.length > 0, 'Should have test products');

        // Test specific product queries
        const testProduct = await ProductModel.findOne({ sku: 'TEST232925' });
        t.ok(testProduct, 'Should find test product by SKU');
        t.equal(testProduct.sku, 'TEST232925', 'Should have correct SKU');
        t.equal(testProduct.brand, 'Test Brand A', 'Should have correct brand');

        // Test vehicle compatibility
        const vehicleProducts = await ProductModel.find({
            'compatibleVehicles.make': 'Jeep',
            'compatibleVehicles.model': 'Commander'
        });
        t.ok(vehicleProducts.length > 0, 'Should find products with vehicle compatibility');

        console.log('✅ Database operations test completed');
        t.pass('Database operations working correctly');

    } catch (error) {
        console.error('❌ Database integration test error:', error);
        t.fail(`Database integration test failed: ${error?.message || error}`);
    } finally {
        try {
            console.log('🧹 Cleaning up test environment...');
            await cleanupTestData();
            await teardownInMemoryDatabase();
            console.log('✅ Cleanup complete');
        } catch (cleanupError) {
            console.error('❌ Cleanup error:', cleanupError);
        }
        t.end();
    }
});

/**
 * Test Data Seeder Tests
 * Verify test data seeding works correctly
 */
tap.test('Test Data Seeder Tests', async (t) => {
    t.setTimeout(60000); // 1 minute timeout

    try {
        console.log('🚀 Testing data seeder...');
        const mongoUri = await setupInMemoryDatabase();
        
        // Test seeding
        await seedTestData();
        
        const ProductModel = getProductModel();
        const products = await ProductModel.find({ sku: { $regex: /^TEST/ } });
        
        t.ok(products.length > 0, 'Should have seeded products');
        
        // Test specific product types
        const kitProducts = await ProductModel.find({ isKit: true });
        t.ok(kitProducts.length > 0, 'Should have kit products');
        
        const vehicleProducts = await ProductModel.find({
            'compatibleVehicles.0': { $exists: true }
        });
        t.ok(vehicleProducts.length > 0, 'Should have products with vehicle compatibility');
        
        console.log('✅ Data seeder test completed');
        t.pass('Data seeder working correctly');

    } catch (error) {
        console.error('❌ Data seeder test error:', error);
        t.fail(`Data seeder test failed: ${error?.message || error}`);
    } finally {
        try {
            await cleanupTestData();
            await teardownInMemoryDatabase();
        } catch (cleanupError) {
            console.error('❌ Cleanup error:', cleanupError);
        }
        t.end();
    }
});

/**
 * Performance Test
 * Test database performance with in-memory setup
 */
tap.test('Database Performance Test', async (t) => {
    t.setTimeout(60000); // 1 minute timeout

    try {
        console.log('🚀 Testing database performance...');
        const mongoUri = await setupInMemoryDatabase();
        
        await seedTestData();
        
        const ProductModel = getProductModel();
        
        // Test query performance
        const startTime = Date.now();
        
        // Run multiple queries
        const queries = [
            ProductModel.find({ sku: { $regex: /^TEST/ } }),
            ProductModel.find({ brand: 'Test Brand A' }),
            ProductModel.find({ 'compatibleVehicles.make': 'Jeep' }),
            ProductModel.find({ isKit: true }),
            ProductModel.findOne({ sku: 'TEST232925' })
        ];
        
        const results = await Promise.all(queries);
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        t.ok(duration < 1000, `Queries should complete quickly (${duration}ms)`);
        t.ok(results.every(result => result !== null), 'All queries should return results');
        
        console.log(`✅ Performance test completed in ${duration}ms`);
        t.pass('Database performance acceptable');

    } catch (error) {
        console.error('❌ Performance test error:', error);
        t.fail(`Performance test failed: ${error?.message || error}`);
    } finally {
        try {
            await cleanupTestData();
            await teardownInMemoryDatabase();
        } catch (cleanupError) {
            console.error('❌ Cleanup error:', cleanupError);
        }
        t.end();
    }
});
