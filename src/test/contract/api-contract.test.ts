/**
 * API Contract Testing
 * Validates API responses match expected schemas and contracts
 */

import tap from 'tap';
import { ProductFactory } from '../factories/product.factory';

interface ApiContractTest {
    name: string;
    endpoint: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    params?: Record<string, any>;
    expectedStatus: number;
    schema: any;
    required?: string[];
    headers?: Record<string, string>;
}

class ApiContractTester {
    private baseUrl: string;

    constructor(baseUrl: string = 'http://localhost:3000') {
        this.baseUrl = baseUrl;
    }

    async testContract(test: ApiContractTest): Promise<boolean> {
        try {
            const url = new URL(test.endpoint, this.baseUrl);
            if (test.params) {
                Object.entries(test.params).forEach(([key, value]) => {
                    url.searchParams.append(key, String(value));
                });
            }

            const response = await fetch(url.toString(), {
                method: test.method,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...test.headers
                }
            });

            // Status code validation
            if (response.status !== test.expectedStatus) {
                console.error(`❌ Status code mismatch for ${test.name}: expected ${test.expectedStatus}, got ${response.status}`);
                return false;
            }

            // Response body validation
            const responseData = await response.json();
            const validationResult = this.validateSchema(responseData, test.schema, test.required || []);

            if (!validationResult.valid) {
                console.error(`❌ Schema validation failed for ${test.name}:`, validationResult.errors);
                return false;
            }

            console.log(`✅ Contract test passed: ${test.name}`);
            return true;
        } catch (error) {
            console.error(`❌ Contract test failed for ${test.name}:`, error);
            return false;
        }
    }

    private validateSchema(data: any, schema: any, required: string[]): { valid: boolean; errors: string[] } {
        const errors: string[] = [];

        // Check required fields
        for (const field of required) {
            if (!(field in data) || data[field] === null || data[field] === undefined) {
                errors.push(`Missing required field: ${field}`);
            }
        }

        // Validate schema structure
        const schemaValidation = this.validateObject(data, schema, '');
        errors.push(...schemaValidation);

        return {
            valid: errors.length === 0,
            errors
        };
    }

    private validateObject(obj: any, schema: any, path: string): string[] {
        const errors: string[] = [];

        if (typeof obj !== 'object' || obj === null) {
            if (schema.type && typeof obj !== schema.type) {
                errors.push(`Type mismatch at ${path}: expected ${schema.type}, got ${typeof obj}`);
            }
            return errors;
        }

        if (schema.properties) {
            for (const [key, subSchema] of Object.entries(schema.properties)) {
                const fieldPath = path ? `${path}.${key}` : key;
                if (key in obj) {
                    errors.push(...this.validateField(obj[key], subSchema, fieldPath));
                }
            }
        }

        return errors;
    }

    private validateField(value: any, schema: any, path: string): string[] {
        const errors: string[] = [];

        if (schema.type) {
            if (Array.isArray(schema.type)) {
                if (!schema.type.includes(typeof value) && !(value === null && schema.type.includes('null'))) {
                    errors.push(`Type mismatch at ${path}: expected one of [${schema.type.join(', ')}], got ${typeof value}`);
                }
            } else if (schema.type === 'array') {
                if (!Array.isArray(value)) {
                    errors.push(`Type mismatch at ${path}: expected array, got ${typeof value}`);
                } else if (schema.items) {
                    value.forEach((item, index) => {
                        errors.push(...this.validateField(item, schema.items, `${path}[${index}]`));
                    });
                }
            } else if (schema.type === 'object') {
                if (typeof value !== 'object' || Array.isArray(value)) {
                    errors.push(`Type mismatch at ${path}: expected object, got ${typeof value}`);
                } else {
                    errors.push(...this.validateObject(value, schema, path));
                }
            } else {
                if (typeof value !== schema.type && !(value === null && schema.type === 'null')) {
                    errors.push(`Type mismatch at ${path}: expected ${schema.type}, got ${typeof value}`);
                }
            }
        }

        return errors;
    }
}

export async function apiContractTests() {
    const tester = new ApiContractTester(process.env.TEST_BASE_URL || 'http://localhost:3000');

    // Product Details API Contract
    tap.test('Product Details API Contract', async (t) => {
        const productDetailsSchema = {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        productDetails: {
                            type: 'object',
                            properties: {
                                sku: { type: 'string' },
                                skuTitle: { type: ['string', 'null'] },
                                description: { type: ['string', 'null'] },
                                pricing: {
                                    type: 'object',
                                    properties: {
                                        regularPrice: { type: 'number' },
                                        salePrice: { type: 'number' }
                                    }
                                }
                            }
                        },
                        meta: {
                            type: 'object',
                            properties: {
                                title: { type: ['string', 'null'] },
                                description: { type: ['string', 'null'] }
                            }
                        },
                        breadcrumbs: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    text: { type: ['string', 'null'] },
                                    value: { type: ['string', 'null'] }
                                }
                            }
                        }
                    }
                },
                isCachedResponse: { type: 'boolean' },
                cacheKey: { type: 'string' }
            }
        };

        const result = await tester.testContract({
            name: 'Product Details Response',
            endpoint: '/v1/pages',
            method: 'GET',
            params: {
                domain: 'carparts.com',
                uri: '/brake-pads/test-sku',
                apikey: process.env.API_GATEWAY_KEY || 'test'
            },
            expectedStatus: 200,
            schema: productDetailsSchema,
            required: ['data', 'isCachedResponse', 'cacheKey']
        });

        t.ok(result, 'Product Details API contract validation should pass');
    });

    // Product Search API Contract
    tap.test('Product Search API Contract', async (t) => {
        const productSearchSchema = {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        products: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    sku: { type: 'string' },
                                    title: { type: ['string', 'null'] },
                                    pricing: {
                                        type: 'object',
                                        properties: {
                                            regularPrice: { type: 'number' }
                                        }
                                    }
                                }
                            }
                        },
                        pagination: {
                            type: 'object',
                            properties: {
                                currentPage: { type: 'number' },
                                totalPages: { type: 'number' },
                                totalItems: { type: 'number' }
                            }
                        }
                    }
                }
            }
        };

        const result = await tester.testContract({
            name: 'Product Search Response',
            endpoint: '/v1/products',
            method: 'GET',
            params: {
                domain: 'carparts.com',
                q: 'brake pads',
                apikey: process.env.API_GATEWAY_KEY || 'test'
            },
            expectedStatus: 200,
            schema: productSearchSchema,
            required: ['data']
        });

        t.ok(result, 'Product Search API contract validation should pass');
    });

    // Error Response Contract
    tap.test('Error Response Contract', async (t) => {
        const errorSchema = {
            type: 'object',
            properties: {
                error: {
                    type: 'object',
                    properties: {
                        message: { type: 'string' },
                        code: { type: ['string', 'number'] },
                        details: { type: ['object', 'null'] }
                    }
                }
            }
        };

        const result = await tester.testContract({
            name: 'Error Response',
            endpoint: '/v1/pages',
            method: 'GET',
            params: {
                domain: 'invalid-domain',
                uri: '/invalid-uri'
                // Missing required apikey
            },
            expectedStatus: 400,
            schema: errorSchema,
            required: ['error']
        });

        t.ok(result, 'Error response contract validation should pass');
    });

    // Health Check Contract
    tap.test('Health Check Contract', async (t) => {
        const healthSchema = {
            type: 'object',
            properties: {
                status: { type: 'string' },
                timestamp: { type: 'string' },
                services: {
                    type: 'object',
                    properties: {
                        database: { type: 'string' },
                        redis: { type: 'string' }
                    }
                }
            }
        };

        const result = await tester.testContract({
            name: 'Health Check Response',
            endpoint: '/health',
            method: 'GET',
            expectedStatus: 200,
            schema: healthSchema,
            required: ['status', 'timestamp']
        });

        t.ok(result, 'Health check contract validation should pass');
    });

    // Performance Headers Contract
    tap.test('Performance Headers Contract', async (t) => {
        try {
            const response = await fetch(`${process.env.TEST_BASE_URL || 'http://localhost:3000'}/v1/pages?domain=carparts.com&uri=/test&apikey=test`);

            // Check required performance headers
            const requiredHeaders = ['x-response-time', 'x-cache-status'];
            const missingHeaders = requiredHeaders.filter(header => !response.headers.get(header));

            t.equal(missingHeaders.length, 0, `All performance headers should be present. Missing: ${missingHeaders.join(', ')}`);

            // Validate response time header format
            const responseTime = response.headers.get('x-response-time');
            if (responseTime) {
                t.match(responseTime, /^\d+ms$/, 'Response time header should be in format "123ms"');
            }

            // Validate cache status header
            const cacheStatus = response.headers.get('x-cache-status');
            if (cacheStatus) {
                t.ok(['HIT', 'MISS', 'BYPASS'].includes(cacheStatus), 'Cache status should be HIT, MISS, or BYPASS');
            }

        } catch (error) {
            t.fail(`Performance headers test failed: ${error.message}`);
        }
    });
}

// Backward Compatibility Tests
export async function backwardCompatibilityTests() {
    tap.test('Backward Compatibility Tests', async (t) => {
        // Test that old API versions still work
        const tester = new ApiContractTester();

        // Legacy API format should still be supported
        const result = await tester.testContract({
            name: 'Legacy API Compatibility',
            endpoint: '/v1/pages',
            method: 'GET',
            params: {
                domain: 'carparts.com',
                uri: '/brake-pads/legacy-test',
                apikey: 'test',
                // Legacy parameter that should still work
                version: '1.0'
            },
            expectedStatus: 200,
            schema: {
                type: 'object',
                properties: {
                    data: { type: 'object' }
                }
            },
            required: ['data']
        });

        t.ok(result, 'Legacy API compatibility should be maintained');
    });
}