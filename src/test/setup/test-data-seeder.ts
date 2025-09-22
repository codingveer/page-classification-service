/**
 * Test Data Seeder for In-Memory Database
 * Provides optimized test data seeding for integration tests
 */

import { getProductModel } from '../../database/models';
import { clearDatabase } from './in-memory-db';
import { setLiveData } from '../../database/lib/liveStore';
import mongoose from 'mongoose';

/**
 * Generate a new ObjectId for test data
 */
function generateTestId(): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId();
}

/**
 * Get essential test products with proper _id fields
 * Optimized for fast seeding and comprehensive coverage
 */
function getEssentialTestProducts() {
    return [
    // Basic products for getMultipleProducts tests
    {
        _id: generateTestId(),
        p_id: "232925",
        sku: "TEST232925",
        brand: "Test Brand A",
        skuTitle: "Test Engine Part A",
        description: "High-quality engine part for testing",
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
        domain: "carparts.com",
        isPlBrand: false,
        isKit: false,
        setKitProductIds: [],
        productAttributes: "",
        Location: ["Test Location"]
    },
    {
        _id: generateTestId(),
        p_id: "313783",
        sku: "TEST313783",
        brand: "Test Brand A",
        skuTitle: "Test Engine Part B",
        description: "Another high-quality engine part for testing",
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
        domain: "carparts.com",
        isPlBrand: false,
        isKit: false,
        setKitProductIds: [],
        productAttributes: "",
        Location: ["Test Location"]
    },

    // Honda Civic products for vehicle compatibility tests
    {
        _id: generateTestId(),
        p_id: "1007646",
        sku: "HD43ER",
        brand: "Kool Vue",
        skuTitle: "Kool Vue Windshield Wiper Blade",
        description: "Premium windshield wiper blade for Honda Civic",
        attr: {
            category: "Auto Parts",
            subcategory: "Windshield Wipers"
        },
        title: "Kool Vue Windshield Wiper Blade",
        price: { amount: 45.99, currency: "USD" },
        listprice: { amount: 65.99, currency: "USD" },
        compatibleVehicles: [
            {
                year: 2011,
                make: "Honda",
                model: "Civic"
            },
            {
                year: 2010,
                make: "Jeep",
                model: "Commander"
            }
        ],
        domain: "carparts.com",
        isPlBrand: false,
        isKit: false,
        setKitProductIds: [],
        productAttributes: "",
        Location: ["Test Location"]
    },
    {
        _id: generateTestId(),
        p_id: "1008164",
        sku: "HD43EL",
        brand: "Kool Vue",
        skuTitle: "Kool Vue Windshield Wiper Blade - Left",
        description: "Left side windshield wiper blade for Honda Civic",
        attr: {
            category: "Auto Parts",
            subcategory: "Windshield Wipers"
        },
        title: "Kool Vue Windshield Wiper Blade - Left",
        price: { amount: 75.99, currency: "USD" },
        listprice: { amount: 95.99, currency: "USD" },
        compatibleVehicles: [
            {
                year: 2011,
                make: "Honda",
                model: "Civic"
            }
        ],
        domain: "carparts.com",
        isPlBrand: false,
        isKit: false,
        setKitProductIds: [],
        productAttributes: "",
        Location: ["Test Location"]
    },

    // Kit products for component/SET testing
    {
        _id: generateTestId(),
        p_id: "C740416",
        sku: "C740416",
        brand: "Centric",
        skuTitle: "Centric Brake Kit Component",
        description: "Component part of brake kit system",
        attr: {
            category: "Auto Parts",
            subcategory: "Brake System"
        },
        title: "Centric Brake Kit Component",
        price: { amount: 199.99, currency: "USD" },
        listprice: { amount: 249.99, currency: "USD" },
        isKit: false,
        setKitProductIds: ["C740417"],
        domain: "carparts.com",
        isPlBrand: false,
        productAttributes: "",
        Location: ["Test Location"]
    },
    {
        _id: generateTestId(),
        p_id: "C740417",
        sku: "C740417",
        brand: "Centric",
        skuTitle: "Centric Brake Kit Main Component",
        description: "Main component of brake kit system",
        attr: {
            category: "Auto Parts",
            subcategory: "Brake System"
        },
        title: "Centric Brake Kit Main Component",
        price: { amount: 149.99, currency: "USD" },
        listprice: { amount: 179.99, currency: "USD" },
        isKit: true,
        setKitProductIds: ["C740416"],
        domain: "carparts.com",
        isPlBrand: false,
        productAttributes: "",
        Location: ["Test Location"]
    },

    // TrueDrive component for kit testing
    {
        _id: generateTestId(),
        p_id: "D281504",
        sku: "D281504",
        brand: "TrueDrive",
        skuTitle: "TrueDrive Component Part",
        description: "Component part for TrueDrive system",
        attr: {
            category: "Auto Parts",
            subcategory: "Drive System"
        },
        title: "TrueDrive Component Part",
        price: { amount: 129.99, currency: "USD" },
        listprice: { amount: 159.99, currency: "USD" },
        isKit: false,
        setKitProductIds: ["D281505", "D281506"],
        domain: "carparts.com",
        isPlBrand: false,
        productAttributes: "",
        Location: ["Test Location"]
    },

    // 4-Seasons fitment test product
    {
        _id: generateTestId(),
        p_id: "246774",
        sku: "FS59007",
        brand: "4-Seasons",
        skuTitle: "4-Seasons Air Filter",
        description: "High-performance air filter for various vehicles",
        attr: {
            category: "Auto Parts",
            subcategory: "Air Filters"
        },
        title: "4-Seasons Air Filter",
        price: { amount: 129.99, currency: "USD" },
        listprice: { amount: 159.99, currency: "USD" },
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
        domain: "carparts.com",
        isPlBrand: false,
        isKit: false,
        setKitProductIds: [],
        productAttributes: "",
        Location: ["Test Location"]
    },

    // Single product for basic tests
    {
        _id: generateTestId(),
        p_id: "15015407",
        sku: "TESTSINGLE15015407",
        brand: "Test Single Brand",
        skuTitle: "Test Single Product",
        description: "Single product for basic testing",
        attr: {
            category: "Auto Parts",
            subcategory: "General"
        },
        title: "Test Single Product",
        price: { amount: 39.99, currency: "USD" },
        listprice: { amount: 49.99, currency: "USD" },
        domain: "carparts.com",
        isPlBrand: false,
        isKit: false,
        setKitProductIds: [],
        productAttributes: "",
        Location: ["Test Location"]
    }
    ];
}

/**
 * Essential test products for integration tests
 * Optimized for fast seeding and comprehensive coverage
 */
export const essentialTestProducts = getEssentialTestProducts();

/**
 * Seed the in-memory database with essential test data
 */
export async function seedTestData(): Promise<void> {
    try {
        console.log('🌱 Seeding in-memory database with test data...');
        
        // Initialize liveStore with test catalog names
        setLiveData({
            catalogName: 'test_products',
            fitmentName: 'test_fitments',
            pageTypeName: 'test_pagetypes'
        });
        
        // Clear existing data first
        await clearDatabase();
        
        const ProductModel = getProductModel();
        if (!ProductModel) {
            throw new Error('Product model is not available. Database connection may not be initialized.');
        }

        // Insert essential test products
        const testProducts = getEssentialTestProducts();
        console.log(`📥 Inserting ${testProducts.length} essential test products...`);
        
        for (let i = 0; i < testProducts.length; i++) {
            const product = testProducts[i];
            try {
                await ProductModel.create(product);
                if (i % 3 === 0) {
                    console.log(`📦 Inserted ${i + 1}/${testProducts.length} products...`);
                }
            } catch (createError) {
                console.warn(`⚠️ Failed to create product ${product.sku}, trying upsert:`, createError);
                // If individual insert fails, try update/insert
                await ProductModel.findOneAndUpdate(
                    { p_id: product.p_id },
                    product,
                    { upsert: true, new: true }
                );
            }
        }

        console.log(`✅ Successfully seeded ${testProducts.length} test products`);
    } catch (error) {
        console.error('❌ Failed to seed test data:', error);
        throw error;
    }
}

/**
 * Clean up test data from in-memory database
 */
export async function cleanupTestData(): Promise<void> {
    try {
        console.log('🧹 Cleaning up test data...');
        await clearDatabase();
        console.log('✅ Test data cleanup complete');
    } catch (error) {
        console.error('❌ Failed to cleanup test data:', error);
        throw error;
    }
}

/**
 * Get test product by SKU
 */
export function getTestProductBySku(sku: string) {
    return essentialTestProducts.find(product => product.sku === sku);
}

/**
 * Get test products by brand
 */
export function getTestProductsByBrand(brand: string) {
    return essentialTestProducts.filter(product => product.brand === brand);
}

/**
 * Get test products with vehicle compatibility
 */
export function getTestProductsWithVehicleCompatibility() {
    return essentialTestProducts.filter(product => 
        product.compatibleVehicles && product.compatibleVehicles.length > 0
    );
}

/**
 * Get test kit products
 */
export function getTestKitProducts() {
    return essentialTestProducts.filter(product => 
        product.isKit || (product.setKitProductIds && product.setKitProductIds.length > 0)
    );
}
