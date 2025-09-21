import mongoose from 'mongoose';
import { getProductModel } from '../../database/models';

/**
 * Test data fixtures for integration tests
 * Contains all the specific product IDs and data that integration tests expect
 */

export const testProductData = [
    // Basic products used in most tests
    {
        p_id: "232925",
        sku: "TEST232925",
        brand: "Test Brand A",
        attr: {
            category: "Auto Parts",
            subcategory: "Engine Parts"
        },
        title: "Test Engine Part A",
        price: { amount: 59.99, currency: "USD" },
        listprice: { amount: 79.99, currency: "USD" },
        compatibleVehicles: [
            {
                year: 2010,
                make: "Jeep",
                model: "Commander"
            }
        ],
        domain: "carparts.com"
    },
    {
        p_id: "313783",
        sku: "TEST313783",
        brand: "Test Brand A",
        attr: {
            category: "Auto Parts",
            subcategory: "Engine Parts"
        },
        title: "Test Engine Part B",
        price: { amount: 89.99, currency: "USD" },
        listprice: { amount: 109.99, currency: "USD" },
        compatibleVehicles: [
            {
                year: 2010,
                make: "Jeep",
                model: "Commander"
            }
        ],
        domain: "carparts.com"
    },

    // Honda Civic products
    {
        p_id: "1007646",
        sku: "TEST1007646",
        brand: "Test Brand B",
        attr: {
            category: "Auto Parts",
            subcategory: "Brake Parts"
        },
        title: "Test Brake Part A",
        price: { amount: 45.99, currency: "USD" },
        listprice: { amount: 65.99, currency: "USD" },
        compatibleVehicles: [
            {
                year: 2011,
                make: "Honda",
                model: "Civic"
            }
        ],
        domain: "carparts.com"
    },
    {
        p_id: "1008164",
        sku: "TEST1008164",
        brand: "Test Brand B",
        attr: {
            category: "Auto Parts",
            subcategory: "Brake Parts"
        },
        title: "Test Brake Part B",
        price: { amount: 75.99, currency: "USD" },
        listprice: { amount: 95.99, currency: "USD" },
        compatibleVehicles: [
            {
                year: 2011,
                make: "Honda",
                model: "Civic"
            }
        ],
        domain: "carparts.com"
    },

    // Kit products
    {
        p_id: "C740416",
        sku: "TESTKIT740416",
        brand: "Test Kit Brand",
        attr: {
            category: "Auto Parts",
            subcategory: "Kit Parts"
        },
        title: "Test Kit Part A",
        price: { amount: 199.99, currency: "USD" },
        listprice: { amount: 249.99, currency: "USD" },
        isKit: true,
        setKitProductIds: ["C740417"],
        domain: "carparts.com"
    },
    {
        p_id: "C740417",
        sku: "TESTKIT740417",
        brand: "Test Kit Brand",
        attr: {
            category: "Auto Parts",
            subcategory: "Kit Parts"
        },
        title: "Test Kit Part B",
        price: { amount: 149.99, currency: "USD" },
        listprice: { amount: 179.99, currency: "USD" },
        isKit: true,
        setKitProductIds: ["C740416"],
        domain: "carparts.com"
    },

    // Bumper cover products
    {
        p_id: "13789943",
        sku: "TESTBUMP13789943",
        part: "Bumper Cover",
        brand: "Test Bumper Brand",
        title: "Test Bumper Cover A",
        price: { amount: 299.99, currency: "USD" },
        domain: "carparts.com"
    },
    {
        p_id: "10286449",
        sku: "TESTBUMP10286449",
        part: "Bumper Cover",
        brand: "Test Bumper Brand",
        title: "Test Bumper Cover B",
        price: { amount: 329.99, currency: "USD" },
        domain: "carparts.com"
    },
    {
        p_id: "11333963",
        sku: "TESTBUMP11333963",
        part: "Bumper Cover",
        brand: "Test Bumper Brand",
        title: "Test Bumper Cover C",
        price: { amount: 279.99, currency: "USD" },
        domain: "carparts.com"
    },
    {
        p_id: "9720081",
        sku: "TESTBUMP9720081",
        part: "Bumper Cover",
        brand: "Test Bumper Brand",
        title: "Test Bumper Cover D",
        price: { amount: 349.99, currency: "USD" },
        domain: "carparts.com"
    },
    {
        p_id: "10336582",
        sku: "TESTBUMP10336582",
        part: "Bumper Cover",
        brand: "Test Bumper Brand",
        title: "Test Bumper Cover E",
        price: { amount: 319.99, currency: "USD" },
        domain: "carparts.com"
    },
    {
        p_id: "9815475",
        sku: "TESTBUMP9815475",
        part: "Bumper Cover",
        brand: "Test Bumper Brand",
        title: "Test Bumper Cover F",
        price: { amount: 289.99, currency: "USD" },
        domain: "carparts.com"
    },

    // Vehicle fitment test products
    {
        p_id: "246774",
        sku: "TESTFIT246774",
        brand: "Test Fitment Brand",
        title: "Test Fitment Part",
        price: { amount: 129.99, currency: "USD" },
        compatibleVehicles: [
            {
                year: 1986,
                make: "Nissan",
                model: "Maxima"
            },
            {
                year: 2010,
                make: "Ford",
                model: "F-150"
            }
        ],
        isVehicleFit: true,
        domain: "carparts.com"
    },

    // Single product test
    {
        p_id: "15015407",
        sku: "TESTSINGLE15015407",
        brand: "Test Single Brand",
        title: "Test Single Product",
        price: { amount: 39.99, currency: "USD" },
        domain: "carparts.com"
    }
];

// Add large array of Ford F-150 products for vehicle filtering tests
const fordF150ProductIds = [
    10717176, 6477794, 13742641, 9757780, 10355018, 10355017, 10355226, 13799783,
    12381347, 9791682, 10355035, 10667596, 9757781, 10909458, 10142302, 13742639,
    13799756, 10355227, 12381344, 10909457, 10355224, 12381346, 10717173, 10717171,
    13605288, 12381348, 13742642, 10355225, 10355036, 12381345, 13604871, 10717174,
    13605395, 13605080, 13742643, 10717175, 9791724, 10717172, 10142303, 13742640,
    10667599, 10142301, 9758064, 9969381, 10667597, 13799795, 9758063
];

fordF150ProductIds.forEach((id, index) => {
    testProductData.push({
        p_id: id.toString(),
        sku: `TESTFORD${id}`,
        brand: "Test Ford Brand",
        title: `Test Ford F-150 Part ${index + 1}`,
        price: { amount: 50 + (index * 5), currency: "USD" },
        compatibleVehicles: [
            {
                year: 2010,
                make: "Ford",
                model: "F-150"
            }
        ],
        isVehicleFit: true,
        domain: "carparts.com"
    });
});

/**
 * Seeds the test database with required product data
 */
export async function seedTestData(): Promise<void> {
    try {
        const ProductModel = getProductModel();

        if (!ProductModel) {
            throw new Error('Product model is not available. Database connection may not be initialized or catalogName not set in live data.');
        }

        // Clear existing test data first (only products with test SKUs)
        // Using findOneAndDelete in a loop to avoid DocumentDB issues
        let deletedCount = 0;
        while (true) {
            const product = await ProductModel.findOneAndDelete({
                sku: { $regex: /^TEST/ }
            });
            if (!product) break;
            deletedCount++;
        }
        if (deletedCount > 0) {
            console.log(`🧹 Cleared ${deletedCount} existing test products`);
        }

        // Insert only the most essential test products to speed up seeding
        const essentialProducts = testProductData.slice(0, 20); // Just the first 20 most important ones

        console.log(`📥 Inserting ${essentialProducts.length} essential test products...`);

        for (let i = 0; i < essentialProducts.length; i++) {
            const product = essentialProducts[i];
            try {
                await ProductModel.create(product);
                if (i % 5 === 0) {
                    console.log(`📦 Inserted ${i + 1}/${essentialProducts.length} products...`);
                }
            } catch (createError) {
                // If individual insert fails, try update/insert
                await ProductModel.findOneAndUpdate(
                    { p_id: product.p_id },
                    product,
                    { upsert: true, new: true }
                );
            }
        }

        console.log(`✅ Seeded ${essentialProducts.length} test products successfully`);
    } catch (error) {
        console.error('❌ Failed to seed test data:', error);
        throw error;
    }
}

/**
 * Cleans up test data from database
 */
export async function cleanupTestData(): Promise<void> {
    try {
        const ProductModel = getProductModel();

        if (!ProductModel) {
            console.log('⚠️ Product model not available for cleanup, skipping...');
            return;
        }

        // Delete only test products (SKUs starting with TEST)
        // Using findOneAndDelete in a loop to avoid DocumentDB issues
        let deletedCount = 0;
        while (true) {
            const product = await ProductModel.findOneAndDelete({
                sku: { $regex: /^TEST/ }
            });
            if (!product) break;
            deletedCount++;
        }

        console.log(`✅ Cleaned up ${deletedCount} test products`);
    } catch (error) {
        console.error('❌ Failed to cleanup test data:', error);
        throw error;
    }
}