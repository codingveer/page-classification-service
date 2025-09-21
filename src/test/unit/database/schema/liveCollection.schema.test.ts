import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import mongoose from 'mongoose'
import LiveCollectionSchema from '../../../../database/schema/liveCollection.schema'

test('LiveCollection Schema tests', async (t) => {
    let LiveCollectionModel: mongoose.Model<any>

    t.beforeEach(async () => {
        LiveCollectionModel = mongoose.model('TestLiveCollection', LiveCollectionSchema)
    })

    t.afterEach(async () => {
        if (mongoose.models.TestLiveCollection) {
            delete mongoose.models.TestLiveCollection
        }
    })

    t.test('schema definition', async (t) => {
        t.test('should have correct field types', async (t) => {
            const schemaObj = LiveCollectionSchema.obj

            t.equal(schemaObj.catalog, String, 'catalog should be String type')
            t.equal(schemaObj.fitment, String, 'fitment should be String type')
            t.equal(schemaObj.pagetypes, String, 'pagetypes should be String type')
        })

        t.test('should have _id: false option', async (t) => {
            const schemaOptions = LiveCollectionSchema.options
            t.equal(schemaOptions._id, false, 'Schema should have _id: false option')
        })

        t.test('should have all expected fields defined', async (t) => {
            const schemaObj = LiveCollectionSchema.obj
            const expectedFields = ['catalog', 'fitment', 'pagetypes']

            expectedFields.forEach(field => {
                t.ok(schemaObj[field], `Should have ${field} field defined`)
            })
        })

        t.test('should not have required constraints', async (t) => {
            const schemaObj = LiveCollectionSchema.obj

            t.notOk(schemaObj.catalog.required, 'catalog should not be required')
            t.notOk(schemaObj.fitment.required, 'fitment should not be required')
            t.notOk(schemaObj.pagetypes.required, 'pagetypes should not be required')
        })
    })

    t.test('validation and instance creation', async (t) => {
        t.test('should create instance with all fields', async (t) => {
            const collectionData = {
                catalog: 'main_catalog',
                fitment: 'vehicle_fitments',
                pagetypes: 'page_types'
            }

            const instance = new LiveCollectionModel(collectionData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.equal(instance.catalog, collectionData.catalog, 'Should set catalog correctly')
            t.equal(instance.fitment, collectionData.fitment, 'Should set fitment correctly')
            t.equal(instance.pagetypes, collectionData.pagetypes, 'Should set pagetypes correctly')
        })

        t.test('should create instance with partial fields', async (t) => {
            const collectionData = {
                catalog: 'products_v2'
            }

            const instance = new LiveCollectionModel(collectionData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.equal(instance.catalog, collectionData.catalog, 'Should set catalog correctly')
            t.equal(instance.fitment, undefined, 'Should have undefined fitment')
            t.equal(instance.pagetypes, undefined, 'Should have undefined pagetypes')
        })

        t.test('should create empty instance', async (t) => {
            const collectionData = {}

            const instance = new LiveCollectionModel(collectionData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors for empty instance')
            t.equal(instance.catalog, undefined, 'Should have undefined catalog')
            t.equal(instance.fitment, undefined, 'Should have undefined fitment')
            t.equal(instance.pagetypes, undefined, 'Should have undefined pagetypes')
        })
    })

    t.test('field value variations', async (t) => {
        t.test('should handle different catalog naming patterns', async (t) => {
            const testCases = [
                { catalog: 'catalog_prod', description: 'underscore naming' },
                { catalog: 'catalog-staging', description: 'hyphen naming' },
                { catalog: 'catalogDev', description: 'camelCase naming' },
                { catalog: 'CATALOG_PROD', description: 'uppercase naming' },
                { catalog: 'catalog.v1', description: 'dot notation' },
                { catalog: 'catalog_2024_01', description: 'date suffix' }
            ]

            for (const testCase of testCases) {
                const collectionData = {
                    catalog: testCase.catalog,
                    fitment: 'fitments',
                    pagetypes: 'pages'
                }

                const instance = new LiveCollectionModel(collectionData)
                const validationError = instance.validateSync()

                t.notOk(validationError, `Should accept ${testCase.description}`)
                t.equal(instance.catalog, testCase.catalog, `Should preserve ${testCase.description}`)
            }
        })

        t.test('should handle different fitment collection names', async (t) => {
            const testCases = [
                'vehicle_fitments',
                'fitment_data',
                'compatibility_matrix',
                'vehicle_compatibility',
                'fitments_v2',
                'part_fitments'
            ]

            for (const fitmentName of testCases) {
                const collectionData = {
                    catalog: 'main',
                    fitment: fitmentName,
                    pagetypes: 'pages'
                }

                const instance = new LiveCollectionModel(collectionData)
                const validationError = instance.validateSync()

                t.notOk(validationError, `Should accept fitment name: ${fitmentName}`)
                t.equal(instance.fitment, fitmentName, `Should preserve fitment name: ${fitmentName}`)
            }
        })

        t.test('should handle different pagetypes collection names', async (t) => {
            const testCases = [
                'page_types',
                'pagetypes',
                'page_metadata',
                'seo_pages',
                'content_types',
                'page_definitions'
            ]

            for (const pagetypeName of testCases) {
                const collectionData = {
                    catalog: 'main',
                    fitment: 'fitments',
                    pagetypes: pagetypeName
                }

                const instance = new LiveCollectionModel(collectionData)
                const validationError = instance.validateSync()

                t.notOk(validationError, `Should accept pagetypes name: ${pagetypeName}`)
                t.equal(instance.pagetypes, pagetypeName, `Should preserve pagetypes name: ${pagetypeName}`)
            }
        })
    })

    t.test('edge cases and boundary conditions', async (t) => {
        t.test('should handle empty strings', async (t) => {
            const collectionData = {
                catalog: '',
                fitment: '',
                pagetypes: ''
            }

            const instance = new LiveCollectionModel(collectionData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept empty strings')
            t.equal(instance.catalog, '', 'Should preserve empty catalog string')
            t.equal(instance.fitment, '', 'Should preserve empty fitment string')
            t.equal(instance.pagetypes, '', 'Should preserve empty pagetypes string')
        })

        t.test('should handle null values', async (t) => {
            const collectionData = {
                catalog: null,
                fitment: null,
                pagetypes: null
            }

            const instance = new LiveCollectionModel(collectionData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept null values')
            t.equal(instance.catalog, null, 'Should preserve null catalog')
            t.equal(instance.fitment, null, 'Should preserve null fitment')
            t.equal(instance.pagetypes, null, 'Should preserve null pagetypes')
        })

        t.test('should handle very long collection names', async (t) => {
            const longName = 'a'.repeat(200)
            const collectionData = {
                catalog: longName,
                fitment: longName,
                pagetypes: longName
            }

            const instance = new LiveCollectionModel(collectionData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept very long collection names')
            t.equal(instance.catalog.length, 200, 'Should preserve long catalog name')
        })

        t.test('should handle special characters in collection names', async (t) => {
            const collectionData = {
                catalog: 'catalog_@#$%_special',
                fitment: 'fitment-with-special!@#',
                pagetypes: 'pagetypes.with.dots'
            }

            const instance = new LiveCollectionModel(collectionData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept special characters')
            t.equal(instance.catalog, collectionData.catalog, 'Should preserve special characters in catalog')
        })
    })

    t.test('real-world usage patterns', async (t) => {
        t.test('should handle production collection configuration', async (t) => {
            const collectionData = {
                catalog: 'products_catalog_v3',
                fitment: 'vehicle_fitment_data',
                pagetypes: 'seo_page_types'
            }

            const instance = new LiveCollectionModel(collectionData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should handle production config')
            t.equal(instance.catalog, 'products_catalog_v3', 'Should set production catalog name')
            t.equal(instance.fitment, 'vehicle_fitment_data', 'Should set production fitment name')
            t.equal(instance.pagetypes, 'seo_page_types', 'Should set production pagetypes name')
        })

        t.test('should handle staging collection configuration', async (t) => {
            const collectionData = {
                catalog: 'products_catalog_staging',
                fitment: 'vehicle_fitment_staging',
                pagetypes: 'seo_page_types_staging'
            }

            const instance = new LiveCollectionModel(collectionData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should handle staging config')
            t.equal(instance.catalog, 'products_catalog_staging', 'Should set staging catalog name')
        })

        t.test('should handle development collection configuration', async (t) => {
            const collectionData = {
                catalog: 'products_catalog_dev',
                fitment: 'vehicle_fitment_dev',
                pagetypes: 'seo_page_types_dev'
            }

            const instance = new LiveCollectionModel(collectionData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should handle development config')
            t.equal(instance.catalog, 'products_catalog_dev', 'Should set development catalog name')
        })

        t.test('should handle environment-specific naming patterns', async (t) => {
            const environments = ['prod', 'staging', 'dev', 'test', 'qa']

            for (const env of environments) {
                const collectionData = {
                    catalog: `catalog_${env}`,
                    fitment: `fitment_${env}`,
                    pagetypes: `pagetypes_${env}`
                }

                const instance = new LiveCollectionModel(collectionData)
                const validationError = instance.validateSync()

                t.notOk(validationError, `Should handle ${env} environment`)
                t.equal(instance.catalog, `catalog_${env}`, `Should set ${env} catalog name`)
            }
        })

        t.test('should handle collection versioning patterns', async (t) => {
            const versions = ['v1', 'v2', 'v3', '2024_01', '2024_q1']

            for (const version of versions) {
                const collectionData = {
                    catalog: `products_${version}`,
                    fitment: `fitments_${version}`,
                    pagetypes: `pages_${version}`
                }

                const instance = new LiveCollectionModel(collectionData)
                const validationError = instance.validateSync()

                t.notOk(validationError, `Should handle ${version} versioning`)
                t.equal(instance.catalog, `products_${version}`, `Should set ${version} catalog name`)
            }
        })

        t.test('should handle partial collection setup', async (t) => {
            const testCases = [
                { catalog: 'main_catalog', description: 'only catalog' },
                { fitment: 'fitment_data', description: 'only fitment' },
                { pagetypes: 'page_types', description: 'only pagetypes' },
                { catalog: 'main', fitment: 'fitments', description: 'catalog and fitment' },
                { catalog: 'main', pagetypes: 'pages', description: 'catalog and pagetypes' },
                { fitment: 'fitments', pagetypes: 'pages', description: 'fitment and pagetypes' }
            ]

            for (const testCase of testCases) {
                const instance = new LiveCollectionModel(testCase)
                const validationError = instance.validateSync()

                t.notOk(validationError, `Should handle ${testCase.description}`)
            }
        })
    })
})