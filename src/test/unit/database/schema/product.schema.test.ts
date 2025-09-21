import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import mongoose from 'mongoose'
import ProductSchema from '../../../../database/schema/product.schema'

test('Product Schema tests', async (t) => {
    let ProductModel: mongoose.Model<any>

    t.beforeEach(async () => {
        ProductModel = mongoose.model('TestProduct', ProductSchema)
    })

    t.afterEach(async () => {
        if (mongoose.models.TestProduct) {
            delete mongoose.models.TestProduct
        }
    })

    t.test('schema definition', async (t) => {
        t.test('should have correct basic field types', async (t) => {
            const schemaObj = ProductSchema.obj

            t.equal(schemaObj._id, mongoose.Schema.Types.ObjectId, '_id should be ObjectId type')
            t.equal(schemaObj.id, String, 'id should be String type')
            t.equal(schemaObj.p_id, String, 'p_id should be String type')
            t.equal(schemaObj.skuTitle, String, 'skuTitle should be String type')
            t.equal(schemaObj.sku, String, 'sku should be String type')
            t.equal(schemaObj.part, String, 'part should be String type')
            t.equal(schemaObj.brand, String, 'brand should be String type')
            t.equal(schemaObj.publishChannelId, String, 'publishChannelId should be String type')
            t.equal(schemaObj.mfrNumber, String, 'mfrNumber should be String type')
            t.equal(schemaObj.description, String, 'description should be String type')
        })

        t.test('should have correct boolean field types', async (t) => {
            const schemaObj = ProductSchema.obj

            t.equal(schemaObj.isPlBrand, Boolean, 'isPlBrand should be Boolean type')
            t.equal(schemaObj.isKit, Boolean, 'isKit should be Boolean type')
            t.equal(schemaObj.extendedProductProtection, Boolean, 'extendedProductProtection should be Boolean type')
            t.equal(schemaObj.ShippingProductProtection, Boolean, 'ShippingProductProtection should be Boolean type')
        })

        t.test('should have correct number field types', async (t) => {
            const schemaObj = ProductSchema.obj

            t.equal(schemaObj.lifetimeReplacement, Number, 'lifetimeReplacement should be Number type')
        })

        t.test('should have correct array field types', async (t) => {
            const schemaObj = ProductSchema.obj

            t.ok(Array.isArray(schemaObj.tools), 'tools should be array type')
            t.equal(schemaObj.tools[0], String, 'tools array should contain String elements')
        })

        t.test('should have correct mixed field types', async (t) => {
            const schemaObj = ProductSchema.obj

            t.equal(schemaObj.topLevelCategory, mongoose.Schema.Types.Mixed, 'topLevelCategory should be Mixed type')
            t.equal(schemaObj.componentSkuQuantity, mongoose.Schema.Types.Mixed, 'componentSkuQuantity should be Mixed type')
            t.equal(schemaObj.compatibleVehicles, mongoose.Schema.Types.Mixed, 'compatibleVehicles should be Mixed type')
            t.equal(schemaObj.price, mongoose.Schema.Types.Mixed, 'price should be Mixed type')
            t.equal(schemaObj.listprice, mongoose.Schema.Types.Mixed, 'listprice should be Mixed type')
            t.equal(schemaObj.shipping, mongoose.Schema.Types.Mixed, 'shipping should be Mixed type')
            t.equal(schemaObj.title, mongoose.Schema.Types.Mixed, 'title should be Mixed type')
        })

        t.test('should have correct nested pricing object structure', async (t) => {
            const pricingField = ProductSchema.obj.pricing

            t.ok(pricingField, 'Should have pricing field')
            t.equal(pricingField.shipping, String, 'pricing.shipping should be String')
            t.equal(pricingField.handling, String, 'pricing.handling should be String')
            t.equal(pricingField.core_price, String, 'pricing.core_price should be String')
            t.equal(pricingField.list_price, String, 'pricing.list_price should be String')
            t.equal(pricingField.save_amount, Number, 'pricing.save_amount should be Number')
            t.equal(pricingField.special_price, String, 'pricing.special_price should be String')
            t.equal(pricingField.regular_price, String, 'pricing.regular_price should be String')
            t.equal(pricingField.shipping_factor, String, 'pricing.shipping_factor should be String')
        })

        t.test('should have _id: false option', async (t) => {
            const schemaOptions = ProductSchema.options
            t.equal(schemaOptions._id, false, 'Schema should have _id: false option')
        })
    })

    t.test('validation and instance creation', async (t) => {
        t.test('should create instance with basic fields', async (t) => {
            const productData = {
                id: 'PROD_001',
                p_id: 'P_001',
                skuTitle: 'Test Product Title',
                sku: 'TEST_SKU_001',
                part: 'Brake Pad',
                brand: 'Test Brand',
                publishChannelId: 'CHANNEL_001',
                mfrNumber: 'MFR_12345',
                description: 'Test product description'
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.equal(instance.id, productData.id, 'Should set id correctly')
            t.equal(instance.sku, productData.sku, 'Should set sku correctly')
            t.equal(instance.brand, productData.brand, 'Should set brand correctly')
        })

        t.test('should create instance with pricing object', async (t) => {
            const productData = {
                id: 'PROD_002',
                sku: 'TEST_SKU_002',
                pricing: {
                    shipping: '9.99',
                    handling: '2.50',
                    core_price: '25.00',
                    list_price: '89.99',
                    save_amount: 15.50,
                    special_price: '74.49',
                    regular_price: '89.99',
                    shipping_factor: '1.2'
                }
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.same(instance.pricing, productData.pricing, 'Should set pricing object correctly')
            t.equal(instance.pricing.save_amount, 15.50, 'Should handle number in pricing')
        })

        t.test('should create instance with boolean fields', async (t) => {
            const productData = {
                id: 'PROD_003',
                sku: 'TEST_SKU_003',
                isPlBrand: true,
                isKit: false,
                extendedProductProtection: true,
                ShippingProductProtection: false
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.equal(instance.isPlBrand, true, 'Should set isPlBrand correctly')
            t.equal(instance.isKit, false, 'Should set isKit correctly')
            t.equal(instance.extendedProductProtection, true, 'Should set extendedProductProtection correctly')
            t.equal(instance.ShippingProductProtection, false, 'Should set ShippingProductProtection correctly')
        })

        t.test('should create instance with array fields', async (t) => {
            const productData = {
                id: 'PROD_004',
                sku: 'TEST_SKU_004',
                tools: ['wrench', 'screwdriver', 'pliers']
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.same(instance.tools, productData.tools, 'Should set tools array correctly')
        })

        t.test('should create instance with mixed type fields', async (t) => {
            const productData = {
                id: 'PROD_005',
                sku: 'TEST_SKU_005',
                topLevelCategory: { id: 1, name: 'Auto Parts' },
                componentSkuQuantity: { 'COMP_001': 2, 'COMP_002': 1 },
                compatibleVehicles: [
                    { make: 'Toyota', model: 'Camry', year: 2020 },
                    { make: 'Honda', model: 'Civic', year: 2019 }
                ],
                price: { amount: 89.99, currency: 'USD' },
                listprice: 99.99,
                shipping: { cost: 9.99, method: 'standard' },
                title: { en: 'English Title', es: 'Spanish Title' }
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.same(instance.topLevelCategory, productData.topLevelCategory, 'Should set topLevelCategory correctly')
            t.same(instance.componentSkuQuantity, productData.componentSkuQuantity, 'Should set componentSkuQuantity correctly')
            t.same(instance.compatibleVehicles, productData.compatibleVehicles, 'Should set compatibleVehicles correctly')
        })
    })

    t.test('edge cases and data type flexibility', async (t) => {
        t.test('should handle empty strings', async (t) => {
            const productData = {
                id: '',
                sku: '',
                brand: '',
                description: ''
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept empty strings')
        })

        t.test('should handle null values', async (t) => {
            const productData = {
                id: 'PROD_006',
                sku: null,
                brand: null,
                description: null,
                isPlBrand: null
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept null values')
        })

        t.test('should handle undefined values', async (t) => {
            const productData = {
                id: 'PROD_007'
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept undefined values for optional fields')
            t.equal(instance.sku, undefined, 'Should have undefined sku')
            t.equal(instance.brand, undefined, 'Should have undefined brand')
        })

        t.test('should handle complex mixed type data', async (t) => {
            const productData = {
                id: 'PROD_008',
                sku: 'COMPLEX_SKU',
                topLevelCategory: {
                    level1: { id: 1, name: 'Auto' },
                    level2: { id: 10, name: 'Engine' },
                    breadcrumb: ['Auto', 'Engine', 'Filters']
                },
                compatibleVehicles: {
                    total: 150,
                    vehicles: [
                        { make: 'Toyota', models: ['Camry', 'Corolla'] },
                        { make: 'Honda', models: ['Civic', 'Accord'] }
                    ]
                }
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should handle complex nested objects')
            t.same(instance.topLevelCategory, productData.topLevelCategory, 'Should preserve complex nested structure')
        })

        t.test('should handle empty arrays', async (t) => {
            const productData = {
                id: 'PROD_009',
                sku: 'EMPTY_ARRAY_SKU',
                tools: []
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept empty arrays')
            t.same(instance.tools, [], 'Should preserve empty array')
        })

        t.test('should handle zero values for numbers', async (t) => {
            const productData = {
                id: 'PROD_010',
                sku: 'ZERO_VALUES_SKU',
                lifetimeReplacement: 0,
                pricing: {
                    save_amount: 0
                }
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept zero values for numbers')
            t.equal(instance.lifetimeReplacement, 0, 'Should preserve zero value')
            t.equal(instance.pricing.save_amount, 0, 'Should preserve zero in nested object')
        })
    })

    t.test('schema behavior with real-world data patterns', async (t) => {
        t.test('should handle typical product data structure', async (t) => {
            const productData = {
                id: 'AC123456',
                p_id: 'P_AC123456',
                skuTitle: 'Premium Brake Pads - Front Set',
                sku: 'BP_FRONT_001',
                part: 'Brake Pad',
                brand: 'AcmeAuto',
                publishChannelId: 'WEB_001',
                mfrNumber: 'BP-FRONT-2024-001',
                description: 'High-performance ceramic brake pads for front wheels',
                universal: 'No',
                tools: ['jack', 'lug_wrench', 'brake_tool'],
                pricing: {
                    shipping: '12.99',
                    handling: '3.50',
                    core_price: '15.00',
                    list_price: '129.99',
                    save_amount: 20.00,
                    special_price: '109.99',
                    regular_price: '129.99',
                    shipping_factor: '1.0'
                },
                productImageUrl: 'https://example.com/images/brake-pad-001.jpg',
                productAttributes: 'ceramic,premium,oem-quality',
                isPlBrand: true,
                topLevelCategory: { id: 1, name: 'Brake System' },
                category: 'Brake Pads',
                subCategory: 'Front Brake Pads',
                kitType: 'Complete Set',
                isKit: true,
                setKitProductId: 'KIT_BP_001',
                lifetimeReplacement: 1,
                componentSkuQuantity: { 'BP_001': 4, 'HARDWARE_001': 1 },
                extendedProductProtection: true,
                ShippingProductProtection: false,
                extendedProductProtectionCategory: 'Brake Components',
                compatibleVehicles: {
                    count: 45,
                    vehicles: [
                        { year: 2020, make: 'Toyota', model: 'Camry' },
                        { year: 2019, make: 'Honda', model: 'Accord' }
                    ]
                }
            }

            const instance = new ProductModel(productData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should handle complete product data without errors')
            t.equal(instance.sku, 'BP_FRONT_001', 'Should preserve sku')
            t.equal(instance.isKit, true, 'Should preserve boolean values')
            t.equal(instance.lifetimeReplacement, 1, 'Should preserve number values')
            t.ok(instance.pricing, 'Should preserve pricing object')
            t.ok(instance.compatibleVehicles, 'Should preserve complex nested objects')
        })
    })
})