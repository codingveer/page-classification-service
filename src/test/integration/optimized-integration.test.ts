/**
 * Optimized Integration Tests
 * Uses Jest for better error handling and setup management
 */

import { 
    setupInMemoryDatabase, 
    teardownInMemoryDatabase, 
    isDatabaseConnected,
    clearDatabase 
} from '../setup/in-memory-db';
import { seedTestData, cleanupTestData } from '../setup/test-data-seeder';
import { getProductModel } from '../../database/models';

describe('Optimized Integration Tests', () => {
    let mongoUri: string;

    beforeAll(async () => {
        console.log('🚀 Setting up in-memory database...');
        mongoUri = await setupInMemoryDatabase();
        console.log('✅ Database setup complete');
    }, 30000);

    afterAll(async () => {
        console.log('🧹 Cleaning up test environment...');
        try {
            await cleanupTestData();
            await teardownInMemoryDatabase();
            console.log('✅ Cleanup complete');
        } catch (error) {
            console.error('❌ Cleanup error:', error);
        }
    }, 30000);

    beforeEach(async () => {
        // Clear database before each test
        await clearDatabase();
    });

    describe('Database Connection', () => {
        test('should connect to in-memory database', () => {
            expect(mongoUri).toBeDefined();
            expect(mongoUri).toContain('127.0.0.1');
            expect(isDatabaseConnected()).toBe(true);
        });
    });

    describe('Test Data Seeding', () => {
        test('should seed test data successfully', async () => {
            await seedTestData();
            
            const ProductModel = getProductModel();
            expect(ProductModel).toBeDefined();
            
            const products = await ProductModel.find({ sku: { $regex: /^TEST/ } });
            expect(Array.isArray(products)).toBe(true);
            expect(products.length).toBeGreaterThan(0);
        });

        test('should find specific test products', async () => {
            await seedTestData();
            
            const ProductModel = getProductModel();
            const testProduct = await ProductModel.findOne({ sku: 'TEST232925' });
            
            expect(testProduct).toBeDefined();
            expect(testProduct?.sku).toBe('TEST232925');
            expect(testProduct?.brand).toBe('Test Brand A');
        });

        test('should handle vehicle compatibility queries', async () => {
            await seedTestData();
            
            const ProductModel = getProductModel();
            const vehicleProducts = await ProductModel.find({
                'compatibleVehicles.make': 'Jeep',
                'compatibleVehicles.model': 'Commander'
            });
            
            expect(vehicleProducts.length).toBeGreaterThan(0);
        });
    });

    describe('Database Performance', () => {
        test('should execute queries efficiently', async () => {
            await seedTestData();
            
            const ProductModel = getProductModel();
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
            
            expect(duration).toBeLessThan(1000);
            expect(results.every(result => result !== null)).toBe(true);
        });
    });

    describe('Error Handling', () => {
        test('should handle database errors gracefully', async () => {
            const ProductModel = getProductModel();
            
            // Try to find a non-existent product
            const nonExistentProduct = await ProductModel.findOne({ sku: 'NONEXISTENT' });
            expect(nonExistentProduct).toBeNull();
        });
    });
});
