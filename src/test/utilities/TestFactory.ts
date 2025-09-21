import { type FastifyInstance } from 'fastify';

/**
 * Test utilities and factories for consistent test data
 */
export class TestFactory {
    /**
     * Creates a standard HTTP test request
     */
    static createHttpRequest(method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH', url: string, payload?: any) {
        return {
            method,
            url,
            ...(payload && { payload })
        };
    }

    /**
     * Creates a pageType test request with site parameter
     */
    static createPageTypeRequest(requestUrl: string, site: string = 'carparts.com') {
        return this.createHttpRequest('GET', `/v3/pageType?site=${site}&request_url=${requestUrl}`);
    }

    /**
     * Parses and validates standard API response
     */
    static parseApiResponse(response: any) {
        const body = JSON.parse(response.payload);
        const { status_code = '', page_type = '', attributes = {} } = body.results || {};

        return {
            statusCode: response.statusCode,
            body,
            results: {
                status_code,
                page_type,
                attributes
            }
        };
    }

    /**
     * Creates test assertions helper
     */
    static createAssertions(t: any) {
        return {
            expectSuccess: (response: any, pageType: string) => {
                const parsed = this.parseApiResponse(response);
                t.equal(parsed.statusCode, 200, 'statusCode should be 200');
                t.equal(parsed.results.status_code, 200, 'status_code should be 200');
                t.equal(parsed.results.page_type, pageType, `page_type should be ${pageType}`);
                return parsed;
            },

            expectAttribute: (attributes: any, attributeName: string, expectedValue?: any) => {
                t.ok(attributes?.[attributeName], `attributes should have ${attributeName}`);
                if (expectedValue !== undefined) {
                    t.equal(attributes[attributeName], expectedValue, `${attributeName} should be ${expectedValue}`);
                }
                return attributes[attributeName];
            },

            expectAttributeProperty: (attribute: any, property: string, expectedValue?: any) => {
                t.ok(attribute?.[property], `${property} should exist`);
                if (expectedValue !== undefined) {
                    t.equal(attribute[property], expectedValue, `${property} should be ${expectedValue}`);
                }
                return attribute[property];
            }
        };
    }
}

/**
 * Test data factory for common test scenarios
 */
export class TestDataFactory {
    static getBasicPageTypeTests() {
        return [
            {
                name: 'part',
                url: '/mirror',
                expectedAttributes: {
                    part: {
                        part_name: 'Mirror',
                        part: 'mirror'
                    }
                }
            },
            {
                name: 'make',
                url: '/toyota',
                expectedAttributes: {
                    make: {}
                }
            },
            {
                name: 'brand',
                url: '/bosch',
                expectedAttributes: {
                    brand: {}
                }
            }
        ];
    }

    static getComplexPageTypeTests() {
        return [
            {
                name: 'make_part',
                url: '/toyota/mirror',
                expectedAttributes: {
                    make: {},
                    part: {}
                }
            },
            {
                name: 'brand_part',
                url: '/bosch/mirror',
                expectedAttributes: {
                    brand: {},
                    part: {}
                }
            },
            {
                name: 'make_model_part',
                url: '/toyota/camry/mirror',
                expectedAttributes: {
                    make: {},
                    model: {},
                    part: {}
                }
            }
        ];
    }

    static getAdvancedPageTypeTests() {
        return [
            {
                name: 'year_make_model',
                url: '/2019/toyota/camry',
                expectedAttributes: {
                    year: {},
                    make: {},
                    model: {}
                }
            },
            {
                name: 'year_make_model_part',
                url: '/2019/toyota/camry/mirror',
                expectedAttributes: {
                    year: {},
                    make: {},
                    model: {},
                    part: {}
                }
            }
        ];
    }

    static getSkuPageTypeTests() {
        return [
            {
                name: 'sku',
                url: '/B000123456',
                expectedAttributes: {
                    sku: {}
                }
            }
        ];
    }

    static getEdgeCaseTests() {
        return [
            {
                name: 'duplicate_brand_handling',
                url: '/aries/superwinch',
                description: 'Single param has 2 different type of data (aries) | 2 Params with same type'
            },
            {
                name: 'same_value_brand_model',
                url: '/brand-model-same-value',
                description: 'URL with Brand and Model with same value | 2 Params with same value'
            }
        ];
    }
}

/**
 * Test runner utilities
 */
export class TestRunner {
    static async runBasicPageTypeTests(app: FastifyInstance, test: any) {
        const testCases = TestDataFactory.getBasicPageTypeTests();

        for (const testCase of testCases) {
            await test(`GET /v3/pageType ${testCase.name}`, async (t: any) => {
                const request = TestFactory.createPageTypeRequest(testCase.url);
                const response = await app.inject(request);
                const assertions = TestFactory.createAssertions(t);

                const parsed = assertions.expectSuccess(response, testCase.name);

                // Check expected attributes
                for (const [attrName, attrProps] of Object.entries(testCase.expectedAttributes)) {
                    const attribute = assertions.expectAttribute(parsed.results.attributes, attrName);

                    // Check specific properties if provided
                    if (typeof attrProps === 'object' && attrProps !== null) {
                        for (const [propName, propValue] of Object.entries(attrProps)) {
                            if (propValue) {
                                assertions.expectAttributeProperty(attribute, propName, propValue);
                            } else {
                                assertions.expectAttributeProperty(attribute, propName);
                            }
                        }
                    }
                }
            });
        }
    }

    static async runComplexPageTypeTests(app: FastifyInstance, test: any) {
        const testCases = TestDataFactory.getComplexPageTypeTests();

        for (const testCase of testCases) {
            await test(`GET /v3/pageType ${testCase.name}`, async (t: any) => {
                const request = TestFactory.createPageTypeRequest(testCase.url);
                const response = await app.inject(request);
                const assertions = TestFactory.createAssertions(t);

                const parsed = assertions.expectSuccess(response, testCase.name);

                // Check all expected attributes exist
                for (const attrName of Object.keys(testCase.expectedAttributes)) {
                    assertions.expectAttribute(parsed.results.attributes, attrName);
                }
            });
        }
    }
}