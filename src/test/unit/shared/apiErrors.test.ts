import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import ApiError from '../../../utils/shared/apiErrors'

test('ApiError class tests', async (t) => {
    t.test('should create ApiError with default values', async (t) => {
        const message = 'Test error message'
        const error = new ApiError(message)

        t.equal(error.message, message, 'Message should be set correctly')
        t.equal(error.code, 500, 'Default code should be 500')
        t.equal(error.status, 500, 'Default status should be 500')
        t.equal(error.name, 'ApiError', 'Name should be ApiError')
        t.ok(error instanceof Error, 'Should be instance of Error')
        t.ok(error instanceof ApiError, 'Should be instance of ApiError')
    })

    t.test('should create ApiError with custom code and status', async (t) => {
        const message = 'Custom error'
        const code = 404
        const status = 404
        const error = new ApiError(message, code, status)

        t.equal(error.message, message, 'Message should be set correctly')
        t.equal(error.code, code, 'Code should be set correctly')
        t.equal(error.status, status, 'Status should be set correctly')
        t.equal(error.name, 'ApiError', 'Name should be ApiError')
    })

    t.test('should handle additional arguments', async (t) => {
        const message = 'Error with extra args'
        const code = 400
        const status = 400
        const extraArg1 = 'extra1'
        const extraArg2 = { data: 'extra2' }

        const error = new ApiError(message, code, status, extraArg1, extraArg2)

        t.equal(error.message, message, 'Message should be set correctly')
        t.equal(error.code, code, 'Code should be set correctly')
        t.equal(error.status, status, 'Status should be set correctly')
    })

    t.test('should return correct status via getStatus method', async (t) => {
        const error = new ApiError('Test', 403, 403)
        t.equal(error.getStatus(), 403, 'getStatus should return correct status')
    })

    t.test('should return correct code via getCode method', async (t) => {
        const error = new ApiError('Test', 403, 403)
        t.equal(error.getCode(), 403, 'getCode should return correct code')
    })

    t.test('should handle different code and status values', async (t) => {
        const error = new ApiError('Test', 1001, 422)

        t.equal(error.getCode(), 1001, 'Code should be different from status')
        t.equal(error.getStatus(), 422, 'Status should be different from code')
    })

    t.test('should maintain Error stack trace', async (t) => {
        const error = new ApiError('Stack test')

        t.ok(error.stack, 'Should have stack trace')
        t.ok(error.stack.includes('Stack test'), 'Stack should include error message')
    })

    t.test('should work with only message parameter', async (t) => {
        const error = new ApiError('Only message')

        t.equal(error.message, 'Only message', 'Message should be set')
        t.equal(error.code, 500, 'Should use default code')
        t.equal(error.status, 500, 'Should use default status')
    })

    t.test('should work with message and code only', async (t) => {
        const error = new ApiError('Message and code', 400)

        t.equal(error.message, 'Message and code', 'Message should be set')
        t.equal(error.code, 400, 'Code should be set')
        t.equal(error.status, 500, 'Should use default status')
    })

    t.test('should handle zero values', async (t) => {
        const error = new ApiError('Zero test', 0, 0)

        t.equal(error.code, 0, 'Code can be zero')
        t.equal(error.status, 0, 'Status can be zero')
    })

    t.test('should handle negative values', async (t) => {
        const error = new ApiError('Negative test', -1, -1)

        t.equal(error.code, -1, 'Code can be negative')
        t.equal(error.status, -1, 'Status can be negative')
    })
})