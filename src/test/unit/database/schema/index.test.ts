import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import {
    ProductSchema,
    VehicleFitmentSchema,
    PageTypeSchema,
    LiveCollectionSchema
} from '../../../../database/schema/index'

test('Schema Index exports tests', async (t) => {
    t.test('should export all schemas', async (t) => {
        t.ok(ProductSchema, 'Should export ProductSchema')
        t.ok(VehicleFitmentSchema, 'Should export VehicleFitmentSchema')
        t.ok(PageTypeSchema, 'Should export PageTypeSchema')
        t.ok(LiveCollectionSchema, 'Should export LiveCollectionSchema')
    })

    t.test('exported schemas should be valid mongoose schemas', async (t) => {
        t.test('ProductSchema validation', async (t) => {
            t.ok(ProductSchema.obj, 'ProductSchema should have obj property')
            t.ok(ProductSchema.options, 'ProductSchema should have options property')
            t.equal(typeof ProductSchema.obj, 'object', 'ProductSchema.obj should be an object')
        })

        t.test('VehicleFitmentSchema validation', async (t) => {
            t.ok(VehicleFitmentSchema.obj, 'VehicleFitmentSchema should have obj property')
            t.ok(VehicleFitmentSchema.options, 'VehicleFitmentSchema should have options property')
            t.equal(typeof VehicleFitmentSchema.obj, 'object', 'VehicleFitmentSchema.obj should be an object')
        })

        t.test('PageTypeSchema validation', async (t) => {
            t.ok(PageTypeSchema.obj, 'PageTypeSchema should have obj property')
            t.equal(typeof PageTypeSchema.obj, 'object', 'PageTypeSchema.obj should be an object')
        })

        t.test('LiveCollectionSchema validation', async (t) => {
            t.ok(LiveCollectionSchema.obj, 'LiveCollectionSchema should have obj property')
            t.ok(LiveCollectionSchema.options, 'LiveCollectionSchema should have options property')
            t.equal(typeof LiveCollectionSchema.obj, 'object', 'LiveCollectionSchema.obj should be an object')
        })
    })

    t.test('schema structure verification', async (t) => {
        t.test('ProductSchema should have expected fields', async (t) => {
            const expectedFields = [
                '_id', 'id', 'p_id', 'skuTitle', 'sku', 'part', 'brand',
                'publishChannelId', 'mfrNumber', 'description', 'pricing',
                'isPlBrand', 'isKit', 'lifetimeReplacement'
            ]

            expectedFields.forEach(field => {
                t.ok(ProductSchema.obj[field], `ProductSchema should have ${field} field`)
            })
        })

        t.test('VehicleFitmentSchema should have expected fields', async (t) => {
            const expectedFields = ['sku', 'fitments', 'fnote', 'titles']

            expectedFields.forEach(field => {
                t.ok(VehicleFitmentSchema.obj[field], `VehicleFitmentSchema should have ${field} field`)
            })
        })

        t.test('PageTypeSchema should have expected fields', async (t) => {
            const expectedFields = ['id', 'value', 'type', 'key']

            expectedFields.forEach(field => {
                t.ok(PageTypeSchema.obj[field], `PageTypeSchema should have ${field} field`)
            })
        })

        t.test('LiveCollectionSchema should have expected fields', async (t) => {
            const expectedFields = ['catalog', 'fitment', 'pagetypes']

            expectedFields.forEach(field => {
                t.ok(LiveCollectionSchema.obj[field], `LiveCollectionSchema should have ${field} field`)
            })
        })
    })

    t.test('schema options verification', async (t) => {
        t.test('schemas with _id: false should be configured correctly', async (t) => {
            const schemasWithoutId = [
                { name: 'ProductSchema', schema: ProductSchema },
                { name: 'VehicleFitmentSchema', schema: VehicleFitmentSchema },
                { name: 'LiveCollectionSchema', schema: LiveCollectionSchema }
            ]

            schemasWithoutId.forEach(({ name, schema }) => {
                t.equal(schema.options._id, false, `${name} should have _id: false`)
            })
        })

        t.test('PageTypeSchema should allow default _id behavior', async (t) => {
            t.notOk(PageTypeSchema.options._id === false, 'PageTypeSchema should allow default _id behavior')
        })
    })

    t.test('schema type consistency', async (t) => {
        t.test('string fields should be consistent', async (t) => {
            const stringFields = [
                { schema: ProductSchema, fields: ['id', 'sku', 'brand'] },
                { schema: VehicleFitmentSchema, fields: ['sku'] },
                { schema: LiveCollectionSchema, fields: ['catalog', 'fitment', 'pagetypes'] }
            ]

            const pageTypeStringFields = [
                { schema: PageTypeSchema, fields: ['value', 'key'] }
            ]

            stringFields.forEach(({ schema, fields }) => {
                fields.forEach(field => {
                    t.equal(schema.obj[field], String, `${field} should be String type`)
                })
            })

            pageTypeStringFields.forEach(({ schema, fields }) => {
                fields.forEach(field => {
                    t.equal(schema.obj[field].type, String, `${field} should be String type`)
                })
            })
        })

        t.test('mixed type fields should be consistent', async (t) => {
            const mixedFields = [
                { schema: ProductSchema, fields: ['topLevelCategory', 'price', 'compatibleVehicles'] },
                { schema: VehicleFitmentSchema, fields: ['fitments', 'fnote', 'titles'] }
            ]

            const mongoose = require('mongoose')
            mixedFields.forEach(({ schema, fields }) => {
                fields.forEach(field => {
                    t.equal(schema.obj[field], mongoose.Schema.Types.Mixed, `${field} should be Mixed type`)
                })
            })
        })
    })

    t.test('import path validation', async (t) => {
        t.test('should successfully import from different paths', async (t) => {
            // Test that we can import the same schemas directly
            const ProductSchemaDirectImport = require('../../../../database/schema/product.schema').default
            const VehicleFitmentSchemaDirectImport = require('../../../../database/schema/fitment.schema').default
            const PageTypeSchemaDirectImport = require('../../../../database/schema/pageType.model').default
            const LiveCollectionSchemaDirectImport = require('../../../../database/schema/liveCollection.schema').default

            t.same(ProductSchema, ProductSchemaDirectImport, 'ProductSchema should match direct import')
            t.same(VehicleFitmentSchema, VehicleFitmentSchemaDirectImport, 'VehicleFitmentSchema should match direct import')
            t.same(PageTypeSchema, PageTypeSchemaDirectImport, 'PageTypeSchema should match direct import')
            t.same(LiveCollectionSchema, LiveCollectionSchemaDirectImport, 'LiveCollectionSchema should match direct import')
        })
    })

    t.test('schema enumeration and validation', async (t) => {
        t.test('PageTypeSchema enum validation', async (t) => {
            const typeField = PageTypeSchema.obj.type
            const expectedEnums = ['part', 'brand', 'year', 'make', 'model', 'submodel', 'engine']

            t.ok(typeField.enum, 'type field should have enum property')
            t.same(typeField.enum, expectedEnums, 'type field should have correct enum values')
        })

        t.test('required field validation', async (t) => {
            const requiredFields = [
                { schema: PageTypeSchema, fields: ['id', 'value', 'type', 'key'] }
            ]

            requiredFields.forEach(({ schema, fields }) => {
                fields.forEach(field => {
                    t.ok(schema.obj[field].required, `${field} should be required`)
                })
            })
        })
    })

    t.test('cross-schema compatibility', async (t) => {
        t.test('schemas should work together without conflicts', async (t) => {
            const mongoose = require('mongoose')

            try {
                const ProductModel = mongoose.model('TestCrossProduct', ProductSchema)
                const VehicleFitmentModel = mongoose.model('TestCrossVehicleFitment', VehicleFitmentSchema)
                const PageTypeModel = mongoose.model('TestCrossPageType', PageTypeSchema)
                const LiveCollectionModel = mongoose.model('TestCrossLiveCollection', LiveCollectionSchema)

                t.ok(ProductModel, 'Should create ProductModel without conflicts')
                t.ok(VehicleFitmentModel, 'Should create VehicleFitmentModel without conflicts')
                t.ok(PageTypeModel, 'Should create PageTypeModel without conflicts')
                t.ok(LiveCollectionModel, 'Should create LiveCollectionModel without conflicts')

                // Clean up
                delete mongoose.models.TestCrossProduct
                delete mongoose.models.TestCrossVehicleFitment
                delete mongoose.models.TestCrossPageType
                delete mongoose.models.TestCrossLiveCollection
            } catch (error) {
                t.fail(`Schemas should not conflict with each other: ${error.message}`)
            }
        })
    })

    t.test('module exports structure', async (t) => {
        t.test('should export exactly the expected schemas', async (t) => {
            const schemaIndex = require('../../../../database/schema/index')
            const exportedKeys = Object.keys(schemaIndex)
            const expectedKeys = ['ProductSchema', 'VehicleFitmentSchema', 'PageTypeSchema', 'LiveCollectionSchema']

            t.same(exportedKeys.sort(), expectedKeys.sort(), 'Should export exactly the expected schema names')
        })

        t.test('should not export any unexpected properties', async (t) => {
            const schemaIndex = require('../../../../database/schema/index')
            const exportedKeys = Object.keys(schemaIndex)

            exportedKeys.forEach(key => {
                t.ok(['ProductSchema', 'VehicleFitmentSchema', 'PageTypeSchema', 'LiveCollectionSchema'].includes(key),
                     `Exported key ${key} should be a known schema`)
            })
        })
    })
})