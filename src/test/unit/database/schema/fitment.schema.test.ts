import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import mongoose from 'mongoose'
import VehicleFitmentSchema from '../../../../database/schema/fitment.schema'

test('VehicleFitment Schema tests', async (t) => {
    let VehicleFitmentModel: mongoose.Model<any>

    t.beforeEach(async () => {
        VehicleFitmentModel = mongoose.model('TestVehicleFitment', VehicleFitmentSchema)
    })

    t.afterEach(async () => {
        if (mongoose.models.TestVehicleFitment) {
            delete mongoose.models.TestVehicleFitment
        }
    })

    t.test('schema definition', async (t) => {
        t.test('should have correct field types', async (t) => {
            const schemaObj = VehicleFitmentSchema.obj

            t.equal(schemaObj.sku, String, 'sku should be String type')
            t.equal(schemaObj.fitments, mongoose.Schema.Types.Mixed, 'fitments should be Mixed type')
            t.equal(schemaObj.fnote, mongoose.Schema.Types.Mixed, 'fnote should be Mixed type')
            t.equal(schemaObj.titles, mongoose.Schema.Types.Mixed, 'titles should be Mixed type')
        })

        t.test('should have _id: false option', async (t) => {
            const schemaOptions = VehicleFitmentSchema.options
            t.equal(schemaOptions._id, false, 'Schema should have _id: false option')
        })

        t.test('should have all required fields defined', async (t) => {
            const schemaObj = VehicleFitmentSchema.obj
            const expectedFields = ['sku', 'fitments', 'fnote', 'titles']

            expectedFields.forEach(field => {
                t.ok(schemaObj[field], `Should have ${field} field defined`)
            })
        })
    })

    t.test('validation and instance creation', async (t) => {
        t.test('should create instance with basic sku field', async (t) => {
            const fitmentData = {
                sku: 'TEST_SKU_001'
            }

            const instance = new VehicleFitmentModel(fitmentData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.equal(instance.sku, fitmentData.sku, 'Should set sku correctly')
        })

        t.test('should create instance with complex fitments data', async (t) => {
            const fitmentData = {
                sku: 'BRAKE_PAD_001',
                fitments: {
                    vehicles: [
                        {
                            year: 2020,
                            make: 'Toyota',
                            model: 'Camry',
                            engine: '2.5L',
                            submodel: 'LE'
                        },
                        {
                            year: 2019,
                            make: 'Honda',
                            model: 'Civic',
                            engine: '1.5L',
                            submodel: 'Sport'
                        }
                    ],
                    total_count: 150,
                    compatibility_score: 0.95
                }
            }

            const instance = new VehicleFitmentModel(fitmentData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.same(instance.fitments, fitmentData.fitments, 'Should set complex fitments data correctly')
        })

        t.test('should create instance with fnote data', async (t) => {
            const fitmentData = {
                sku: 'ENGINE_PART_001',
                fnote: {
                    warnings: ['Check engine compatibility', 'Professional installation recommended'],
                    installation_notes: 'Requires special tools',
                    warranty_info: '2 year limited warranty',
                    additional_info: {
                        difficulty_level: 'Expert',
                        estimated_time: '3-4 hours'
                    }
                }
            }

            const instance = new VehicleFitmentModel(fitmentData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.same(instance.fnote, fitmentData.fnote, 'Should set fnote data correctly')
        })

        t.test('should create instance with titles data', async (t) => {
            const fitmentData = {
                sku: 'MULTI_LANG_PART_001',
                titles: {
                    en: 'Premium Brake Pads',
                    es: 'Pastillas de Freno Premium',
                    fr: 'Plaquettes de Frein Premium',
                    default: 'Premium Brake Pads',
                    seo_title: 'High Performance Brake Pads for Toyota and Honda',
                    short_title: 'Brake Pads'
                }
            }

            const instance = new VehicleFitmentModel(fitmentData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.same(instance.titles, fitmentData.titles, 'Should set titles data correctly')
        })

        t.test('should create instance with all fields populated', async (t) => {
            const fitmentData = {
                sku: 'COMPLETE_FITMENT_001',
                fitments: {
                    compatible_vehicles: [
                        { year: 2020, make: 'Toyota', model: 'Camry' },
                        { year: 2019, make: 'Honda', model: 'Accord' }
                    ],
                    fitment_notes: 'Universal fit for most sedans'
                },
                fnote: {
                    installation: 'Professional installation recommended',
                    warranty: '3 year warranty'
                },
                titles: {
                    en: 'Universal Brake Kit',
                    es: 'Kit de Frenos Universal'
                }
            }

            const instance = new VehicleFitmentModel(fitmentData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should not have validation errors')
            t.equal(instance.sku, fitmentData.sku, 'Should set sku correctly')
            t.same(instance.fitments, fitmentData.fitments, 'Should set fitments correctly')
            t.same(instance.fnote, fitmentData.fnote, 'Should set fnote correctly')
            t.same(instance.titles, fitmentData.titles, 'Should set titles correctly')
        })
    })

    t.test('mixed type field flexibility', async (t) => {
        t.test('should handle different data types for fitments', async (t) => {
            const testCases = [
                {
                    name: 'array of objects',
                    fitments: [
                        { make: 'Toyota', model: 'Camry' },
                        { make: 'Honda', model: 'Civic' }
                    ]
                },
                {
                    name: 'string value',
                    fitments: 'Universal fitment for all vehicles'
                },
                {
                    name: 'number value',
                    fitments: 12345
                },
                {
                    name: 'boolean value',
                    fitments: true
                },
                {
                    name: 'nested object',
                    fitments: {
                        categories: {
                            sedans: ['Toyota Camry', 'Honda Accord'],
                            suvs: ['Toyota RAV4', 'Honda CR-V']
                        },
                        metadata: {
                            last_updated: '2024-01-15',
                            verified: true
                        }
                    }
                }
            ]

            for (const testCase of testCases) {
                const fitmentData = {
                    sku: `TEST_${testCase.name.replace(/\s+/g, '_').toUpperCase()}`,
                    fitments: testCase.fitments
                }

                const instance = new VehicleFitmentModel(fitmentData)
                const validationError = instance.validateSync()

                t.notOk(validationError, `Should accept ${testCase.name} for fitments`)
                t.same(instance.fitments, testCase.fitments, `Should preserve ${testCase.name} data`)
            }
        })

        t.test('should handle different data types for fnote', async (t) => {
            const testCases = [
                {
                    name: 'simple string',
                    fnote: 'Installation note: Use torque wrench'
                },
                {
                    name: 'array of strings',
                    fnote: ['Note 1', 'Note 2', 'Note 3']
                },
                {
                    name: 'complex object',
                    fnote: {
                        warnings: ['Check compatibility'],
                        tips: ['Use proper tools'],
                        warranty: { duration: '2 years', coverage: 'full' }
                    }
                },
                {
                    name: 'null value',
                    fnote: null
                }
            ]

            for (const testCase of testCases) {
                const fitmentData = {
                    sku: `FNOTE_${testCase.name.replace(/\s+/g, '_').toUpperCase()}`,
                    fnote: testCase.fnote
                }

                const instance = new VehicleFitmentModel(fitmentData)
                const validationError = instance.validateSync()

                t.notOk(validationError, `Should accept ${testCase.name} for fnote`)
                t.same(instance.fnote, testCase.fnote, `Should preserve ${testCase.name} data`)
            }
        })

        t.test('should handle different data types for titles', async (t) => {
            const testCases = [
                {
                    name: 'simple string',
                    titles: 'Product Title'
                },
                {
                    name: 'multilingual object',
                    titles: {
                        en: 'English Title',
                        es: 'Título en Español',
                        fr: 'Titre Français'
                    }
                },
                {
                    name: 'array format',
                    titles: ['Primary Title', 'Secondary Title', 'Alternative Title']
                },
                {
                    name: 'complex structure',
                    titles: {
                        main: { en: 'Main Title', es: 'Título Principal' },
                        seo: { en: 'SEO Title', es: 'Título SEO' },
                        display: { en: 'Display Title', es: 'Título de Visualización' }
                    }
                }
            ]

            for (const testCase of testCases) {
                const fitmentData = {
                    sku: `TITLES_${testCase.name.replace(/\s+/g, '_').toUpperCase()}`,
                    titles: testCase.titles
                }

                const instance = new VehicleFitmentModel(fitmentData)
                const validationError = instance.validateSync()

                t.notOk(validationError, `Should accept ${testCase.name} for titles`)
                t.same(instance.titles, testCase.titles, `Should preserve ${testCase.name} data`)
            }
        })
    })

    t.test('edge cases and boundary conditions', async (t) => {
        t.test('should handle empty values', async (t) => {
            const fitmentData = {
                sku: '',
                fitments: {},
                fnote: {},
                titles: {}
            }

            const instance = new VehicleFitmentModel(fitmentData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept empty values')
            t.equal(instance.sku, '', 'Should preserve empty string sku')
            t.same(instance.fitments, {}, 'Should preserve empty object fitments')
        })

        t.test('should handle undefined values', async (t) => {
            const fitmentData = {
                sku: 'UNDEFINED_TEST'
            }

            const instance = new VehicleFitmentModel(fitmentData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept undefined values for optional fields')
            t.equal(instance.fitments, undefined, 'Should have undefined fitments')
            t.equal(instance.fnote, undefined, 'Should have undefined fnote')
            t.equal(instance.titles, undefined, 'Should have undefined titles')
        })

        t.test('should handle null values', async (t) => {
            const fitmentData = {
                sku: 'NULL_TEST',
                fitments: null,
                fnote: null,
                titles: null
            }

            const instance = new VehicleFitmentModel(fitmentData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should accept null values')
            t.equal(instance.fitments, null, 'Should preserve null fitments')
            t.equal(instance.fnote, null, 'Should preserve null fnote')
            t.equal(instance.titles, null, 'Should preserve null titles')
        })

        t.test('should handle very large data structures', async (t) => {
            const largeFitments = {
                vehicles: Array.from({ length: 1000 }, (_, i) => ({
                    id: i,
                    year: 2000 + (i % 25),
                    make: `Make_${i % 10}`,
                    model: `Model_${i % 50}`,
                    engine: `${1.0 + (i % 5)}L`
                })),
                metadata: {
                    total_count: 1000,
                    last_updated: new Date().toISOString(),
                    processing_time: '45ms'
                }
            }

            const fitmentData = {
                sku: 'LARGE_DATA_TEST',
                fitments: largeFitments
            }

            const instance = new VehicleFitmentModel(fitmentData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should handle large data structures')
            t.equal(instance.fitments.vehicles.length, 1000, 'Should preserve large array')
        })
    })

    t.test('real-world data patterns', async (t) => {
        t.test('should handle typical vehicle fitment data', async (t) => {
            const fitmentData = {
                sku: 'BP_CERAMIC_001',
                fitments: {
                    universal: false,
                    vehicle_specific: true,
                    compatible_vehicles: [
                        {
                            year_range: { start: 2018, end: 2023 },
                            make: 'Toyota',
                            models: ['Camry', 'Avalon'],
                            engines: ['2.5L 4-Cyl', '3.5L V6'],
                            notes: 'Fits all trim levels'
                        },
                        {
                            year_range: { start: 2019, end: 2024 },
                            make: 'Honda',
                            models: ['Accord'],
                            engines: ['1.5L Turbo', '2.0L'],
                            notes: 'Sport trim requires different part'
                        }
                    ],
                    exclusions: [
                        { make: 'Toyota', model: 'Camry', year: 2017, reason: 'Different brake system' }
                    ],
                    confidence_score: 0.98
                },
                fnote: {
                    installation_warnings: [
                        'Torque brake caliper bolts to 70 ft-lbs',
                        'Bed brakes properly after installation'
                    ],
                    compatibility_notes: 'Check rotor thickness before installation',
                    warranty: {
                        duration: '3 years',
                        coverage: 'Material defects only',
                        conditions: 'Professional installation required'
                    }
                },
                titles: {
                    primary: 'Premium Ceramic Brake Pads',
                    seo: 'High Performance Ceramic Brake Pads for Toyota Camry Honda Accord',
                    short: 'Ceramic Brake Pads',
                    localized: {
                        en_us: 'Premium Ceramic Brake Pads',
                        en_ca: 'Premium Ceramic Brake Pads',
                        es_mx: 'Pastillas de Freno Cerámicas Premium'
                    }
                }
            }

            const instance = new VehicleFitmentModel(fitmentData)
            const validationError = instance.validateSync()

            t.notOk(validationError, 'Should handle comprehensive fitment data')
            t.equal(instance.sku, 'BP_CERAMIC_001', 'Should preserve sku')
            t.ok(instance.fitments.compatible_vehicles, 'Should preserve vehicle data')
            t.ok(instance.fnote.warranty, 'Should preserve warranty info')
            t.ok(instance.titles.localized, 'Should preserve localized titles')
        })
    })
})