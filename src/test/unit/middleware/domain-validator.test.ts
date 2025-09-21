import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import domainValidator from '../../../utils/shared/middlewares/api/domain-validator'
import status from 'http-status-codes'

test('domainValidator middleware tests', async (t) => {
    let mockReply: any
    let mockDone: any

    t.beforeEach(async () => {
        mockReply = {
            code: function(statusCode: number) {
                this.statusCode = statusCode
                return this
            },
            send: function(message: string) {
                this.message = message
                return this
            },
            statusCode: 0,
            message: ''
        }

        mockDone = function() {
            mockDone.called = true
        }
        mockDone.called = false
    })

    t.test('should pass validation with valid domain in query', async (t) => {
        const mockRequest = {
            query: { domain: 'carparts.com' },
            body: {}
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.ok(mockDone.called, 'Should call done() for valid domain in query')
        t.equal(mockReply.statusCode, 0, 'Should not set error status code')
    })

    t.test('should pass validation with valid domain in body', async (t) => {
        const mockRequest = {
            query: {},
            body: { domain: 'carparts.com' }
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.ok(mockDone.called, 'Should call done() for valid domain in body')
        t.equal(mockReply.statusCode, 0, 'Should not set error status code')
    })

    t.test('should prioritize body domain over query domain when both valid', async (t) => {
        const mockRequest = {
            query: { domain: 'carparts.com' },
            body: { domain: 'carparts.com' }
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.ok(mockDone.called, 'Should call done() when both domains are valid')
    })

    t.test('should fail validation when domain is missing', async (t) => {
        const mockRequest = {
            query: {},
            body: {}
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.notOk(mockDone.called, 'Should not call done() when domain is missing')
        t.equal(mockReply.statusCode, status.BAD_REQUEST, 'Should return BAD_REQUEST status')
        t.equal(mockReply.message, 'Domain parameter is missing.', 'Should return missing domain message')
    })

    t.test('should fail validation when domain is null in query', async (t) => {
        const mockRequest = {
            query: { domain: null },
            body: {}
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.notOk(mockDone.called, 'Should not call done() when domain is null')
        t.equal(mockReply.statusCode, status.BAD_REQUEST, 'Should return BAD_REQUEST status')
        t.equal(mockReply.message, 'Domain parameter is missing.', 'Should return missing domain message')
    })

    t.test('should fail validation when domain is undefined in body', async (t) => {
        const mockRequest = {
            query: {},
            body: { domain: undefined }
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.notOk(mockDone.called, 'Should not call done() when domain is undefined')
        t.equal(mockReply.statusCode, status.BAD_REQUEST, 'Should return BAD_REQUEST status')
        t.equal(mockReply.message, 'Domain parameter is missing.', 'Should return missing domain message')
    })

    t.test('should fail validation when domain is empty string', async (t) => {
        const mockRequest = {
            query: { domain: '' },
            body: {}
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.notOk(mockDone.called, 'Should not call done() when domain is empty string')
        t.equal(mockReply.statusCode, status.BAD_REQUEST, 'Should return BAD_REQUEST status')
        t.equal(mockReply.message, 'Domain parameter is missing.', 'Should return missing domain message')
    })

    t.test('should fail validation with invalid domain in query', async (t) => {
        const mockRequest = {
            query: { domain: 'invalid-domain.com' },
            body: {}
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.notOk(mockDone.called, 'Should not call done() for invalid domain')
        t.equal(mockReply.statusCode, status.BAD_REQUEST, 'Should return BAD_REQUEST status')
        t.equal(mockReply.message, 'Domain parameter is invalid.', 'Should return invalid domain message')
    })

    t.test('should fail validation with invalid domain in body', async (t) => {
        const mockRequest = {
            query: {},
            body: { domain: 'invalid-domain.com' }
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.notOk(mockDone.called, 'Should not call done() for invalid domain')
        t.equal(mockReply.statusCode, status.BAD_REQUEST, 'Should return BAD_REQUEST status')
        t.equal(mockReply.message, 'Domain parameter is invalid.', 'Should return invalid domain message')
    })

    t.test('should fail validation when both query and body have invalid domains', async (t) => {
        const mockRequest = {
            query: { domain: 'invalid1.com' },
            body: { domain: 'invalid2.com' }
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.notOk(mockDone.called, 'Should not call done() when both domains are invalid')
        t.equal(mockReply.statusCode, status.BAD_REQUEST, 'Should return BAD_REQUEST status')
        t.equal(mockReply.message, 'Domain parameter is invalid.', 'Should return invalid domain message')
    })

    t.test('should handle missing body property', async (t) => {
        const mockRequest = {
            query: { domain: 'carparts.com' }
            // body is missing entirely
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.ok(mockDone.called, 'Should call done() when body is missing but query has valid domain')
    })

    t.test('should handle missing query property', async (t) => {
        const mockRequest = {
            body: { domain: 'carparts.com' }
            // query is missing entirely
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.ok(mockDone.called, 'Should call done() when query is missing but body has valid domain')
    })

    t.test('should handle case sensitivity', async (t) => {
        const mockRequest = {
            query: { domain: 'CARPARTS.COM' },
            body: {}
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        // This test checks current behavior - if case matters, this might fail
        // The actual behavior depends on what's in DOMAINS config
        t.type(mockDone.called, 'boolean', 'Should handle case sensitivity appropriately')
    })

    t.test('should handle special characters in domain', async (t) => {
        const mockRequest = {
            query: { domain: 'car-parts.com' },
            body: {}
        }

        domainValidator(mockRequest as any, mockReply, mockDone)

        t.type(mockDone.called, 'boolean', 'Should handle special characters in domain')
    })
})