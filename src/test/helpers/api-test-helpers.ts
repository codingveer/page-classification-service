import { type FastifyInstance } from 'fastify'
import { type Test } from 'tap'

export interface ApiResponse {
    response: any
    body: any
    statusCode: number
}

/**
 * Helper function to make API requests and parse JSON responses
 */
export const apiTest = async (
    app: FastifyInstance,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    url: string,
    payload?: any
): Promise<ApiResponse> => {
    const requestOptions: any = {
        method,
        url
    }

    if (payload && (method === 'POST' || method === 'PUT')) {
        requestOptions.payload = payload
    }

    const response = await app.inject(requestOptions)

    let body: any
    try {
        body = JSON.parse(response.payload)
    } catch (error) {
        body = response.payload
    }

    return {
        response,
        body,
        statusCode: response.statusCode
    }
}

/**
 * Helper function to assert successful API responses
 */
export const expectSuccess = (t: Test, result: ApiResponse, expectedData?: any) => {
    t.equal(result.statusCode, 200, 'Status code should be 200')
    t.equal(result.body.status_code, 200, 'Response status_code should be 200')

    if (expectedData) {
        t.has(result.body.data, expectedData, 'Response should contain expected data')
    }
}

/**
 * Helper function to assert error responses
 */
export const expectError = (t: Test, result: ApiResponse, expectedStatusCode: number, expectedMessage?: string) => {
    t.equal(result.statusCode, expectedStatusCode, `Status code should be ${expectedStatusCode}`)

    if (expectedMessage) {
        t.match(result.body, expectedMessage, 'Response should contain expected error message')
    }
}

/**
 * Helper function to create test request objects
 */
export const createTestRequest = (query: any = {}, body: any = {}, params: any = {}) => {
    return {
        query,
        body,
        params,
        headers: {},
        log: { error: () => {}, info: () => {}, warn: () => {} }
    }
}

/**
 * Helper function to create mock Fastify reply objects
 */
export const createMockReply = () => {
    const reply = {
        statusCode: 200,
        message: '',
        sent: false,
        code: function(code: number) {
            this.statusCode = code
            return this
        },
        send: function(payload: any) {
            this.message = payload
            this.sent = true
            return this
        },
        header: function(name: string, value: string) {
            return this
        }
    }
    return reply
}

/**
 * Helper function to test product API responses
 */
export const expectProductResponse = (t: Test, result: ApiResponse, expectedCount?: number) => {
    t.equal(result.statusCode, 200, 'Status code should be 200')
    t.ok(result.body.data, 'Response should have data property')
    t.ok(result.body.data.products, 'Data should have products array')
    t.ok(Array.isArray(result.body.data.products), 'Products should be an array')

    if (expectedCount !== undefined) {
        t.equal(result.body.data.products.length, expectedCount, `Should have ${expectedCount} products`)
    }
}

/**
 * Helper function to test page type API responses
 */
export const expectPageTypeResponse = (t: Test, result: ApiResponse, expectedPageType?: string) => {
    t.equal(result.statusCode, 200, 'Status code should be 200')
    t.ok(result.body.results, 'Response should have results property')
    t.equal(result.body.results.status_code, 200, 'Results status_code should be 200')

    if (expectedPageType) {
        t.equal(result.body.results.page_type, expectedPageType, `Page type should be ${expectedPageType}`)
    }
}

/**
 * Helper function to create test data for vehicle information
 */
export const createTestVehicle = (year = '2020', make = 'Toyota', model = 'Camry') => {
    return { year, make, model }
}

/**
 * Helper function to generate test SKUs and product IDs
 */
export const TestData = {
    getValidProductIds: () => ['TEST_PROD_1', 'TEST_PROD_2'],
    getValidSku: () => 'TEST_SKU_001',
    getValidBrand: () => 'Test Brand',
    getValidDomain: () => 'carparts.com',
    getValidVehicle: () => createTestVehicle(),
    getInvalidDomain: () => 'invalid-domain.com'
}

/**
 * Helper function to measure test execution time
 */
export const timeTest = async (testFn: () => Promise<void>) => {
    const start = Date.now()
    await testFn()
    const end = Date.now()
    return end - start
}

/**
 * Helper function to retry flaky tests
 */
export const retryTest = async (testFn: () => Promise<boolean>, maxRetries = 3) => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            const success = await testFn()
            if (success) return true
        } catch (error) {
            if (i === maxRetries - 1) throw error
        }
    }
    return false
}