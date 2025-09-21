import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import BaseController from '../../../utils/shared/BaseController'

test('BaseController tests', async (t) => {
    let controller: BaseController

    t.beforeEach(async () => {
        controller = new BaseController()
    })

    t.test('constructor', async (t) => {
        t.ok(controller instanceof BaseController, 'Should create instance correctly')
    })

    t.test('getFields method', async (t) => {
        t.test('should parse fields from query string', async (t) => {
            const request = {
                query: { fields: 'name,email,phone' },
                body: {}
            }

            const result = controller.getFields(request)
            t.same(result, ['name', 'email', 'phone'], 'Should parse comma-separated fields')
        })

        t.test('should parse fields from body when query is empty', async (t) => {
            const request = {
                query: {},
                body: { fields: 'title,description' }
            }

            const result = controller.getFields(request)
            t.same(result, ['title', 'description'], 'Should parse fields from body')
        })

        t.test('should prefer query over body', async (t) => {
            const request = {
                query: { fields: 'query_field' },
                body: { fields: 'body_field' }
            }

            const result = controller.getFields(request)
            t.same(result, ['query_field'], 'Should prefer query over body')
        })

        t.test('should handle section=above', async (t) => {
            const request = {
                query: { section: 'above', fields: 'above_field1,above_field2' },
                body: {}
            }

            const result = controller.getFields(request)
            t.same(result, ['above_field1', 'above_field2'], 'Should handle above section')
        })

        t.test('should handle empty fields', async (t) => {
            const request = {
                query: { fields: '' },
                body: {}
            }

            const result = controller.getFields(request)
            t.same(result, [], 'Should return empty array for empty fields')
        })

        t.test('should remove duplicates and empty strings', async (t) => {
            const request = {
                query: { fields: 'name,email,name,,phone,email' },
                body: {}
            }

            const result = controller.getFields(request)
            t.same(result, ['name', 'email', 'phone'], 'Should remove duplicates and empty strings')
        })

        t.test('should trim whitespace', async (t) => {
            const request = {
                query: { fields: ' name , email , phone ' },
                body: {}
            }

            const result = controller.getFields(request)
            t.same(result, ['name', 'email', 'phone'], 'Should trim whitespace')
        })

        t.test('should return empty array when no fields', async (t) => {
            const request = {
                query: {},
                body: {}
            }

            const result = controller.getFields(request)
            t.same(result, [], 'Should return empty array when no fields')
        })
    })

    t.test('getDomain method', async (t) => {
        t.test('should get domain from body', async (t) => {
            const request = {
                query: {},
                body: { domain: 'carparts.com' }
            }

            const result = controller.getDomain(request)
            t.equal(result, 'carparts.com', 'Should get domain from body')
        })

        t.test('should get domain from query', async (t) => {
            const request = {
                query: { domain: 'autoparts.com' },
                body: {}
            }

            const result = controller.getDomain(request)
            t.equal(result, 'autoparts.com', 'Should get domain from query')
        })

        t.test('should prefer body over query', async (t) => {
            const request = {
                query: { domain: 'query.com' },
                body: { domain: 'body.com' }
            }

            const result = controller.getDomain(request)
            t.equal(result, 'body.com', 'Should prefer body over query')
        })

        t.test('should return empty string when no domain', async (t) => {
            const request = {
                query: {},
                body: {}
            }

            const result = controller.getDomain(request)
            t.equal(result, '', 'Should return empty string when no domain')
        })
    })

    t.test('getOrderId method', async (t) => {
        t.test('should get orderId from body', async (t) => {
            const request = {
                query: {},
                body: { orderId: 'ORDER123' },
                params: {}
            }

            const result = controller.getOrderId(request)
            t.equal(result, 'ORDER123', 'Should get orderId from body')
        })

        t.test('should get orderId from query', async (t) => {
            const request = {
                query: { orderId: 'ORDER456' },
                body: {},
                params: {}
            }

            const result = controller.getOrderId(request)
            t.equal(result, 'ORDER456', 'Should get orderId from query')
        })

        t.test('should get orderId from params', async (t) => {
            const request = {
                query: {},
                body: {},
                params: { orderId: 'ORDER789' }
            }

            const result = controller.getOrderId(request)
            t.equal(result, 'ORDER789', 'Should get orderId from params')
        })

        t.test('should prioritize body > query > params', async (t) => {
            const request = {
                query: { orderId: 'QUERY_ORDER' },
                body: { orderId: 'BODY_ORDER' },
                params: { orderId: 'PARAMS_ORDER' }
            }

            const result = controller.getOrderId(request)
            t.equal(result, 'BODY_ORDER', 'Should prioritize body over others')
        })

        t.test('should return empty string when no orderId', async (t) => {
            const request = {
                query: {},
                body: {},
                params: {}
            }

            const result = controller.getOrderId(request)
            t.equal(result, '', 'Should return empty string when no orderId')
        })
    })

    t.test('_aboveFields method', async (t) => {
        t.test('should parse above fields correctly', async (t) => {
            const fields = 'field1,field2,field3'
            const result = controller._aboveFields(fields)
            t.same(result, ['field1', 'field2', 'field3'], 'Should parse above fields')
        })

        t.test('should handle duplicates and empty strings in above fields', async (t) => {
            const fields = 'field1,field2,field1,,field3'
            const result = controller._aboveFields(fields)
            t.same(result, ['field1', 'field2', 'field3'], 'Should remove duplicates and empty strings')
        })

        t.test('should trim whitespace in above fields', async (t) => {
            const fields = ' field1 , field2 , field3 '
            const result = controller._aboveFields(fields)
            t.same(result, ['field1', 'field2', 'field3'], 'Should trim whitespace')
        })
    })

    t.test('edge cases', async (t) => {
        t.test('should handle missing request properties', async (t) => {
            const request = {}

            const fieldsResult = controller.getFields(request)
            const domainResult = controller.getDomain(request)
            const orderIdResult = controller.getOrderId(request)

            t.same(fieldsResult, [], 'Should handle missing query/body for fields')
            t.equal(domainResult, '', 'Should handle missing query/body for domain')
            t.equal(orderIdResult, '', 'Should handle missing query/body/params for orderId')
        })

        t.test('should handle null/undefined values', async (t) => {
            const request = {
                query: { fields: null, domain: undefined, orderId: null },
                body: { fields: undefined, domain: null },
                params: { orderId: undefined }
            }

            const fieldsResult = controller.getFields(request)
            const domainResult = controller.getDomain(request)
            const orderIdResult = controller.getOrderId(request)

            t.same(fieldsResult, [], 'Should handle null/undefined fields')
            t.equal(domainResult, '', 'Should handle null/undefined domain')
            t.equal(orderIdResult, '', 'Should handle null/undefined orderId')
        })
    })
})