import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import mongoose from 'mongoose'
import PageTypeSchema from '../../../../database/schema/pageType.model'

test('PageType Schema tests', async (t) => {
    let PageTypeModel: mongoose.Model<any>

    t.beforeEach(async () => {
        PageTypeModel = mongoose.model('TestPageType', PageTypeSchema)
    })

    t.afterEach(async () => {
        if (mongoose.models.TestPageType) {
            delete mongoose.models.TestPageType
        }
    })

    t.test('schema definition', async (t) => {
        t.test('should have correct schema structure', async (t) => {
            const schemaObj = PageTypeSchema.obj

            t.ok(schemaObj.id, 'Should have id field')
            t.equal(schemaObj.id.type, Number, 'id should be Number type')
            t.equal(schemaObj.id.required, true, 'id should be required')

            t.ok(schemaObj.value, 'Should have value field')
            t.equal(schemaObj.value.type, String, 'value should be String type')
            t.equal(schemaObj.value.required, true, 'value should be required')

            t.ok(schemaObj.type, 'Should have type field')
            t.equal(schemaObj.type.type, String, 'type should be String type')
            t.equal(schemaObj.type.required, true, 'type should be required')

            t.ok(schemaObj.key, 'Should have key field')
            t.equal(schemaObj.key.type, String, 'key should be String type')
            t.equal(schemaObj.key.required, true, 'key should be required')
        })

        t.test('should have correct enum values for type field', async (t) => {
            const typeField = PageTypeSchema.obj.type
            const expectedEnums = ['part', 'brand', 'year', 'make', 'model', 'submodel', 'engine']

            t.same(typeField.enum, expectedEnums, 'Should have correct enum values')
        })

        t.test('should have optional fields', async (t) => {
            const schemaObj = PageTypeSchema.obj

            t.ok(schemaObj.make_key, 'Should have make_key field')
            t.equal(schemaObj.make_key.type, String, 'make_key should be String type')
            t.notOk(schemaObj.make_key.required, 'make_key should not be required')

            t.ok(schemaObj.make_id, 'Should have make_id field')
            t.equal(schemaObj.make_id.type, Number, 'make_id should be Number type')
            t.notOk(schemaObj.make_id.required, 'make_id should not be required')

            t.ok(schemaObj.cylinder, 'Should have cylinder field')
            t.equal(schemaObj.cylinder.type, String, 'cylinder should be String type')
            t.notOk(schemaObj.cylinder.required, 'cylinder should not be required')

            t.ok(schemaObj.liter, 'Should have liter field')
            t.equal(schemaObj.liter.type, String, 'liter should be String type')
            t.notOk(schemaObj.liter.required, 'liter should not be required')
        })
    })

    t.test('validation', async (t) => {
        t.test('should validate with all required fields', async (t) => {
            const validData = {
                id: 12345,
                value: 'Toyota',
                type: 'make',
                key: 'toyota'
            }

            const instance = new PageTypeModel(validData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors with valid data')
        })

        t.test('should fail validation without required fields', async (t) => {
            const invalidData = {
                value: 'Toyota'
            }

            const instance = new PageTypeModel(invalidData)
            const validationError = instance.validateSync()

            t.ok(validationError, 'Should have validation errors')
            t.ok(validationError.errors.id, 'Should have error for missing id')
            t.ok(validationError.errors.type, 'Should have error for missing type')
            t.ok(validationError.errors.key, 'Should have error for missing key')
        })

        t.test('should fail validation with invalid type enum', async (t) => {
            const invalidData = {
                id: 12345,
                value: 'Toyota',
                type: 'invalid_type',
                key: 'toyota'
            }

            const instance = new PageTypeModel(invalidData)
            const validationError = instance.validateSync()

            t.ok(validationError, 'Should have validation errors')
            t.ok(validationError.errors.type, 'Should have error for invalid type enum')
            t.match(validationError.errors.type.message, /is not a valid enum value/, 'Should have enum validation message')
        })

        t.test('should validate with optional fields', async (t) => {
            const validData = {
                id: 12345,
                value: 'Toyota Camry',
                type: 'model',
                key: 'toyota-camry',
                make_key: 'toyota',
                make_id: 1,
                cylinder: '4',
                liter: '2.5'
            }

            const instance = new PageTypeModel(validData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors with optional fields')
        })
    })

    t.test('field types validation', async (t) => {
        t.test('should accept valid field types', async (t) => {
            const testCases = [
                { type: 'part', description: 'part type' },
                { type: 'brand', description: 'brand type' },
                { type: 'year', description: 'year type' },
                { type: 'make', description: 'make type' },
                { type: 'model', description: 'model type' },
                { type: 'submodel', description: 'submodel type' },
                { type: 'engine', description: 'engine type' }
            ]

            for (const testCase of testCases) {
                const validData = {
                    id: 12345,
                    value: `Test ${testCase.type}`,
                    type: testCase.type,
                    key: `test-${testCase.type}`
                }

                const instance = new PageTypeModel(validData)
                const validationError = instance.validateSync()

                t.notOk(validationError, `Should validate ${testCase.description}`)
            }
        })

        t.test('should handle edge cases for optional number fields', async (t) => {
            const validData = {
                id: 0,
                value: 'Test',
                type: 'part',
                key: 'test',
                make_id: 0
            }

            const instance = new PageTypeModel(validData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept 0 as valid number for optional fields')
        })

        t.test('should handle empty strings for optional fields', async (t) => {
            const validData = {
                id: 12345,
                value: 'Test',
                type: 'part',
                key: 'test',
                make_key: '',
                cylinder: '',
                liter: ''
            }

            const instance = new PageTypeModel(validData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept empty strings for optional string fields')
        })
    })

    t.test('schema instance methods', async (t) => {
        t.test('should create instance with all fields', async (t) => {
            const data = {
                id: 98765,
                value: 'Honda Civic',
                type: 'model',
                key: 'honda-civic',
                make_key: 'honda',
                make_id: 2,
                cylinder: '4',
                liter: '1.8'
            }

            const instance = new PageTypeModel(data)

            t.equal(instance.id, data.id, 'Should set id correctly')
            t.equal(instance.value, data.value, 'Should set value correctly')
            t.equal(instance.type, data.type, 'Should set type correctly')
            t.equal(instance.key, data.key, 'Should set key correctly')
            t.equal(instance.make_key, data.make_key, 'Should set make_key correctly')
            t.equal(instance.make_id, data.make_id, 'Should set make_id correctly')
            t.equal(instance.cylinder, data.cylinder, 'Should set cylinder correctly')
            t.equal(instance.liter, data.liter, 'Should set liter correctly')
        })

        t.test('should handle undefined optional fields', async (t) => {
            const data = {
                id: 98765,
                value: 'Test Part',
                type: 'part',
                key: 'test-part'
            }

            const instance = new PageTypeModel(data)

            t.equal(instance.make_key, undefined, 'Should have undefined make_key')
            t.equal(instance.make_id, undefined, 'Should have undefined make_id')
            t.equal(instance.cylinder, undefined, 'Should have undefined cylinder')
            t.equal(instance.liter, undefined, 'Should have undefined liter')
        })
    })
})