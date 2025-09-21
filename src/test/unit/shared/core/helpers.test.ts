import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import {
    encode,
    decode,
    isFalsy,
    encodeToLower,
    seoEncode,
    getImageBaseUrl,
    generateProductUri,
    generateContentsUri,
    sortByKey,
    getLinkByPageAttr,
    getTextByPageAttr,
    convertToUNBXDFormat,
    encodeToVLP,
    ucwords,
    htmlEntities,
    getProductsForStkPricing,
    getStaticSavingAmount,
    getUpdatedPricing,
    stripTags
} from '../../../../utils/shared/core/helpers'

test('helpers utility functions', async (t) => {
    t.test('encode function', async (t) => {
        t.test('should encode special characters correctly', async (t) => {
            t.equal(encode('Test & Company'), 'Test_-and-_Company', 'Should encode ampersand and spaces')
            t.equal(encode('Price: $29.99'), 'Price:_$29-dot-99', 'Should encode dots and spaces')
            t.equal(encode('Size (Large)'), 'Size_-openp-Large-closep-', 'Should encode parentheses')
            t.equal(encode('A + B = C'), 'A_-plus-_B_=_C', 'Should encode plus sign')
            t.equal(encode('Model; Type'), 'Model-semi-_Type', 'Should encode semicolon')
            t.equal(encode('Path/To/File'), 'Path-fs-To-fs-File', 'Should encode forward slashes')
            t.equal(encode('Quote "Mark"'), 'Quote_-qt-Mark-qt-', 'Should encode quotes')
            t.equal(encode('A, B, C'), 'A-comma-_B-comma-_C', 'Should encode commas')
        })

        t.test('should handle edge cases', async (t) => {
            t.equal(encode(''), '', 'Should handle empty string')
            t.equal(encode('   '), '', 'Should handle whitespace-only string')
            t.equal(encode(123), '123', 'Should handle numbers')
            t.equal(encode(), '', 'Should handle undefined input')
        })
    })

    t.test('decode function', async (t) => {
        t.test('should decode encoded strings correctly', async (t) => {
            t.equal(decode('Test_-and-_Company'), 'Test & Company', 'Should decode ampersand and spaces')
            t.equal(decode('Price:_$29-dot-99'), 'Price: $29.99', 'Should decode dots and spaces')
            t.equal(decode('Size_-openp-Large-closep-'), 'Size (Large)', 'Should decode parentheses')
            t.equal(decode('A_-plus-_B_=_C'), 'A + B = C', 'Should decode plus sign')
            t.equal(decode('Model-semi-_Type'), 'Model; Type', 'Should decode semicolon')
            t.equal(decode('Path-fs-To-fs-File'), 'Path/To/File', 'Should decode forward slashes')
            t.equal(decode('Quote_-qt-Mark-qt-'), 'Quote "Mark"', 'Should decode quotes')
            t.equal(decode('A-comma-_B-comma-_C'), 'A, B, C', 'Should decode commas')
        })

        t.test('should handle avoidUnderscoreReplace parameter', async (t) => {
            t.equal(decode('Test_-and-_Company', false), 'Test & Company', 'Should replace underscores when false')
            t.equal(decode('Test_-and-_Company', true), 'Test_&_Company', 'Should not replace underscores when true')
        })

        t.test('should handle edge cases', async (t) => {
            t.equal(decode(''), '', 'Should handle empty string')
            t.equal(decode('   '), '', 'Should handle whitespace-only string')
            t.equal(decode(123), '123', 'Should handle numbers')
            t.equal(decode(), '', 'Should handle undefined input')
        })
    })

    t.test('isFalsy function', async (t) => {
        t.test('should identify falsy values correctly', async (t) => {
            t.ok(isFalsy(false), 'Should identify false as falsy')
            t.ok(isFalsy(0), 'Should identify 0 as falsy')
            t.ok(isFalsy(''), 'Should identify empty string as falsy')
            t.ok(isFalsy(null), 'Should identify null as falsy')
            t.ok(isFalsy(undefined), 'Should identify undefined as falsy')
            t.ok(isFalsy({}), 'Should identify empty object as falsy')
            t.ok(isFalsy([]), 'Should identify empty array as falsy')
        })

        t.test('should identify truthy values correctly', async (t) => {
            t.notOk(isFalsy(true), 'Should identify true as truthy')
            t.notOk(isFalsy(1), 'Should identify 1 as truthy')
            t.notOk(isFalsy('hello'), 'Should identify non-empty string as truthy')
            t.notOk(isFalsy({ a: 1 }), 'Should identify non-empty object as truthy')
            t.notOk(isFalsy([1, 2, 3]), 'Should identify non-empty array as truthy')
        })
    })

    t.test('encodeToLower function', async (t) => {
        t.test('should encode and convert to lowercase', async (t) => {
            t.equal(encodeToLower('TEST & Company'), 'test_-and-_company', 'Should encode and lowercase')
            t.equal(encodeToLower('PRODUCT (LARGE)'), 'product_-openp-large-closep-', 'Should handle uppercase')
            t.equal(encodeToLower(''), '', 'Should handle empty string')
        })
    })

    t.test('seoEncode function', async (t) => {
        t.test('should perform SEO encoding correctly', async (t) => {
            t.equal(seoEncode('Test & Company'), 'test-and-company', 'Should encode for SEO')
            t.equal(seoEncode('Product.html'), 'product', 'Should remove .html extension')
            t.equal(seoEncode('path/details'), 'path', 'Should remove /details')
            t.equal(seoEncode('L-R Brand'), 'l-and-r-brand', 'Should handle L-R pattern')
            t.equal(seoEncode('T-H Products'), 't-and-h-products', 'Should handle T-H pattern')
            t.equal(seoEncode('B-G Parts'), 'b-and-g-parts', 'Should handle B-G pattern')
            t.equal(seoEncode('B-M Components'), 'b-and-m-components', 'Should handle B-M pattern')
            t.equal(seoEncode('K-N Systems'), 'k-and-n-systems', 'Should handle K-N pattern')
            t.equal(seoEncode('J-L Tools'), 'j-and-l-tools', 'Should handle J-L pattern')
        })

        t.test('should handle noLower parameter', async (t) => {
            t.equal(seoEncode('TEST Product', false), 'test-product', 'Should lowercase when noLower is false')
            t.equal(seoEncode('TEST Product', true), 'TEST-Product', 'Should preserve case when noLower is true')
        })

        t.test('should handle special SEO cases', async (t) => {
            t.equal(seoEncode('apuro'), 'apa-uro', 'Should handle apuro special case')
            t.equal(seoEncode('candm'), 'c-and-m', 'Should handle candm special case')
            t.equal(seoEncode('pop---lock'), 'pop-lock', 'Should handle pop---lock special case')
            t.equal(seoEncode('vaip---vision'), 'vaip-vision', 'Should handle vaip---vision special case')
        })

        t.test('should clean up multiple dashes', async (t) => {
            t.equal(seoEncode('test---product'), 'test-product', 'Should convert triple dashes to single')
            t.equal(seoEncode('test--product'), 'test-product', 'Should convert double dashes to single')
        })
    })

    t.test('getImageBaseUrl function', async (t) => {
        const originalEnv = process.env.CP_BASE_IMAGE_URL
        process.env.CP_BASE_IMAGE_URL = 'https://images.example.com'

        t.teardown(() => {
            process.env.CP_BASE_IMAGE_URL = originalEnv
        })

        t.test('should return correct base URL for domains', async (t) => {
            t.equal(getImageBaseUrl('cp.example.com'), 'https://images.example.com', 'Should match cp domain')
            t.equal(getImageBaseUrl('carparts.example.com'), 'https://images.example.com', 'Should match carparts domain')
            t.equal(getImageBaseUrl('other.example.com'), 'https://images.example.com', 'Should return default for other domains')
        })
    })

    t.test('generateProductUri function', async (t) => {
        t.test('should generate product URI correctly', async (t) => {
            const product1 = {
                brand: 'Toyota',
                part: 'Brake Pad',
                sku: 'BP001',
                brand_sku: 'TOY-BP001'
            }
            t.equal(generateProductUri(product1), '/brake-pad/toyota/bp001', 'Should generate full URI')

            const product2 = {
                brand: 'Honda',
                part: 'Air Filter'
            }
            t.equal(generateProductUri(product2), '/air-filter/honda', 'Should generate partial URI')

            const product3 = {
                part: 'Oil Filter'
            }
            t.equal(generateProductUri(product3), '/oil-filter', 'Should generate part-only URI')

            const product4 = {}
            t.equal(generateProductUri(product4), '', 'Should handle empty product')
        })

        t.test('should handle empty or missing fields', async (t) => {
            const product = {
                brand: '',
                part: 'Test Part',
                sku: ''
            }
            t.equal(generateProductUri(product), '/test-part', 'Should skip empty fields')
        })
    })

    t.test('generateContentsUri function', async (t) => {
        t.test('should convert URL format correctly', async (t) => {
            t.equal(generateContentsUri('/brand/part/model'), 'brand~part~model', 'Should convert slashes to tildes')
            t.equal(generateContentsUri('brand/part/model'), 'brand~part~model', 'Should handle URL without leading slash')
            t.equal(generateContentsUri(''), '', 'Should handle empty URL')
            t.equal(generateContentsUri('/single'), 'single', 'Should handle single segment')
        })
    })

    t.test('sortByKey function', async (t) => {
        t.test('should sort object keys alphabetically', async (t) => {
            const obj = { z: 1, a: 2, m: 3, b: 4 }
            const sorted = sortByKey(obj)
            const keys = Object.keys(sorted)
            t.same(keys, ['a', 'b', 'm', 'z'], 'Should sort keys alphabetically')
            t.equal(sorted.a, 2, 'Should preserve values')
        })

        t.test('should handle recursive sorting', async (t) => {
            const obj = {
                z: { z: 1, a: 2 },
                a: { m: 3, b: 4 }
            }
            const sorted = sortByKey(obj, true)
            const topKeys = Object.keys(sorted)
            const nestedKeys1 = Object.keys(sorted.a)
            const nestedKeys2 = Object.keys(sorted.z)

            t.same(topKeys, ['a', 'z'], 'Should sort top-level keys')
            t.same(nestedKeys1, ['b', 'm'], 'Should sort nested keys')
            t.same(nestedKeys2, ['a', 'z'], 'Should sort nested keys')
        })

        t.test('should not recursively sort arrays', async (t) => {
            const obj = {
                z: [3, 1, 2],
                a: { c: 1, b: 2 }
            }
            const sorted = sortByKey(obj, true)
            t.same(sorted.z, [3, 1, 2], 'Should not sort array contents')
            t.same(Object.keys(sorted.a), ['b', 'c'], 'Should sort object keys')
        })
    })

    t.test('getLinkByPageAttr function', async (t) => {
        t.test('should generate links with object attributes', async (t) => {
            const pageAttr = {
                brand: { brand_name: 'Toyota' },
                part: { part_name: 'Brake Pad' },
                make: { make_name: 'Honda' },
                model: { model_name: 'Civic' },
                year: { year: '2020' }
            }
            t.equal(getLinkByPageAttr(pageAttr), '/toyota/brake-pad/honda/civic/2020', 'Should generate full link')
        })

        t.test('should generate links with string attributes', async (t) => {
            const pageAttr = {
                brand: 'Toyota',
                part: 'Brake Pad',
                make: 'Honda',
                model: 'Civic',
                year: '2020'
            }
            t.equal(getLinkByPageAttr(pageAttr), '/toyota/brake-pad/honda/civic/2020', 'Should handle string attributes')
        })

        t.test('should handle partial attributes', async (t) => {
            const pageAttr = {
                brand: 'Toyota',
                part: 'Brake Pad'
            }
            t.equal(getLinkByPageAttr(pageAttr), '/toyota/brake-pad', 'Should handle partial attributes')
        })

        t.test('should handle URL encoded values', async (t) => {
            const pageAttr = {
                brand: 'Test%20Brand',
                part: 'Test%20Part'
            }
            t.equal(getLinkByPageAttr(pageAttr), '/test-brand/test-part', 'Should decode URL encoded values')
        })
    })

    t.test('getTextByPageAttr function', async (t) => {
        t.test('should generate text with object attributes', async (t) => {
            const pageAttr = {
                brand: { brand_name: 'Toyota' },
                make: { make_name: 'Honda' },
                model: { model_name: 'Civic' },
                year: { year: '2020' },
                part: { part_name: 'Brake Pad' }
            }
            t.equal(getTextByPageAttr(pageAttr), 'Toyota Honda Civic 2020 Brake Pad', 'Should generate full text')
        })

        t.test('should generate text with string attributes', async (t) => {
            const pageAttr = {
                brand: 'Toyota',
                make: 'Honda',
                model: 'Civic',
                year: '2020',
                part: 'Brake Pad'
            }
            t.equal(getTextByPageAttr(pageAttr), 'Toyota Honda Civic 2020 Brake Pad', 'Should handle string attributes')
        })

        t.test('should handle partial attributes', async (t) => {
            const pageAttr = {
                brand: 'Toyota',
                part: 'Brake Pad'
            }
            t.equal(getTextByPageAttr(pageAttr), 'Toyota Brake Pad', 'Should handle partial attributes')
        })

        t.test('should handle URL encoded values', async (t) => {
            const pageAttr = {
                brand: 'Test%20Brand',
                part: 'Test%20Part'
            }
            t.equal(getTextByPageAttr(pageAttr), 'Test Brand Test Part', 'Should decode URL encoded values')
        })
    })

    t.test('encodeToVLP function', async (t) => {
        t.test('should encode for VLP format correctly', async (t) => {
            t.equal(encodeToVLP('Test & Company'), 'Test_-and-_Company', 'Should encode ampersand and spaces')
            t.equal(encodeToVLP('Price: $29.99'), 'Price:_$29-dot-99', 'Should encode dots')
            t.equal(encodeToVLP('Size (Large)'), 'Size_-openp-Large-closep-', 'Should encode parentheses')
            t.equal(encodeToVLP('A + B'), 'A_-plus-_B', 'Should encode plus sign')
            t.equal(encodeToVLP('Type; Model'), 'Type-semmi-_Model', 'Should encode semicolon')
            t.equal(encodeToVLP('Path/File'), 'Path-fs-File', 'Should encode forward slash')
            t.equal(encodeToVLP('Quote\\Mark'), 'Quote-qt-Mark', 'Should encode backslash')
            t.equal(encodeToVLP('A, B, C'), 'A-comma-_B-comma-_C', 'Should encode commas')
        })

        t.test('should handle edge cases', async (t) => {
            t.equal(encodeToVLP(''), '', 'Should handle empty string')
            t.equal(encodeToVLP(), '', 'Should handle undefined input')
            t.equal(encodeToVLP(123), '123', 'Should handle numbers')
        })
    })

    t.test('ucwords function', async (t) => {
        t.test('should capitalize first letter of each word', async (t) => {
            t.equal(ucwords('hello world'), 'Hello World', 'Should capitalize each word')
            t.equal(ucwords('test product name'), 'Test Product Name', 'Should handle multiple words')
            t.equal(ucwords('UPPERCASE TEXT'), 'Uppercase Text', 'Should handle uppercase input')
            t.equal(ucwords('mixedCase text'), 'Mixedcase Text', 'Should handle mixed case')
            t.equal(ucwords(''), '', 'Should handle empty string')
            t.equal(ucwords(), '', 'Should handle undefined input')
        })
    })

    t.test('htmlEntities function', async (t) => {
        t.test('should encode HTML entities correctly', async (t) => {
            t.equal(htmlEntities('<div>Hello & "World"</div>'), '&lt;div&gt;Hello &amp; &quot;World&quot;&lt;/div&gt;', 'Should encode all HTML entities')
            t.equal(htmlEntities('A & B > C < D'), 'A &amp; B &gt; C &lt; D', 'Should encode comparison operators')
            t.equal(htmlEntities('Say "Hello"'), 'Say &quot;Hello&quot;', 'Should encode quotes')
            t.equal(htmlEntities('Plain text'), 'Plain text', 'Should not modify plain text')
        })
    })

    t.test('getProductsForStkPricing function', async (t) => {
        t.test('should extract strikethrough pricing data', async (t) => {
            const widgets = [
                {
                    name: 'other_widget',
                    data: 'other data'
                },
                {
                    name: 'strikethrough_ab',
                    apiDetails: { product1: 'data1' },
                    layoutParams: { variant1: 'param1' }
                }
            ]

            const result = getProductsForStkPricing(widgets)
            t.same(result.stkProducts, { product1: 'data1' }, 'Should extract apiDetails')
            t.same(result.stkVariants, { variant1: 'param1' }, 'Should extract layoutParams')
        })

        t.test('should handle edge cases', async (t) => {
            t.same(getProductsForStkPricing([]), { stkProducts: {}, stkVariants: {} }, 'Should handle empty array')
            t.same(getProductsForStkPricing(null), {}, 'Should handle null input')
            t.same(getProductsForStkPricing(undefined), {}, 'Should handle undefined input')
            t.same(getProductsForStkPricing('not array'), {}, 'Should handle non-array input')

            const widgetsWithoutStk = [{ name: 'other', data: 'test' }]
            const result = getProductsForStkPricing(widgetsWithoutStk)
            t.same(result.stkProducts, {}, 'Should return empty object when no strikethrough widget')
        })
    })

    t.test('getStaticSavingAmount function', async (t) => {
        t.test('should calculate static saving amount correctly', async (t) => {
            const existingPricing = { regularPrice: 100 }
            const productDetails = { brand: 'Toyota', sku: 'SKU123' }
            const stkProducts = { Toyota: { SKU123: true } }
            const stkVariants = { a: 20, b: 15, c: 10 }

            const resultA = getStaticSavingAmount(existingPricing, productDetails, 'a', stkProducts, stkVariants)
            t.equal(resultA.savePercent, 20, 'Should set correct save percent')
            t.equal(resultA.listPrice, 125, 'Should calculate correct list price')
            t.equal(resultA.saveAmount, 25, 'Should calculate correct save amount')

            const resultB = getStaticSavingAmount(existingPricing, productDetails, 'b', stkProducts, stkVariants)
            t.equal(resultB.savePercent, 15, 'Should handle different variant')
        })

        t.test('should handle zero variant', async (t) => {
            const existingPricing = { regularPrice: 100 }
            const productDetails = { brand: 'Toyota', sku: 'SKU123' }
            const stkProducts = { Toyota: { SKU123: true } }
            const stkVariants = { zero: 0 }

            const result = getStaticSavingAmount(existingPricing, productDetails, 'zero', stkProducts, stkVariants)
            t.equal(result.listPrice, 0, 'Should set list price to 0 for zero variant')
            t.equal(result.saveAmount, 0, 'Should set save amount to 0 for zero variant')
        })

        t.test('should return original pricing when not in static list', async (t) => {
            const existingPricing = { regularPrice: 100 }
            const productDetails = { brand: 'Honda', sku: 'SKU456' }
            const stkProducts = { Toyota: { SKU123: true } }
            const stkVariants = { a: 20 }

            const result = getStaticSavingAmount(existingPricing, productDetails, 'a', stkProducts, stkVariants)
            t.same(result, existingPricing, 'Should return original pricing unchanged')
        })
    })

    t.test('getUpdatedPricing function', async (t) => {
        t.test('should merge pricing correctly', async (t) => {
            const originalPricing = {
                regular_price: 100,
                list_price: 120,
                save_amount: 20,
                shipping: 10
            }
            const newPricing = {
                regular_price: 90,
                save_amount: 15
            }

            const result = getUpdatedPricing(originalPricing, newPricing)
            t.equal(result.regularPrice, 90, 'Should update regular price')
            t.equal(result.saveAmount, 15, 'Should update save amount')
            t.equal(result.listPrice, 120, 'Should keep original list price')
            t.equal(result.shipping, 10, 'Should keep original shipping')
        })

        t.test('should handle different property naming conventions', async (t) => {
            const camelCasePricing = {
                regularPrice: 100,
                listPrice: 120,
                saveAmount: 20
            }

            const result = getUpdatedPricing(camelCasePricing, {})
            t.equal(result.regularPrice, 100, 'Should handle camelCase properties')
            t.equal(result.listPrice, 120, 'Should handle camelCase properties')
        })

        t.test('should handle empty pricing', async (t) => {
            const result = getUpdatedPricing({}, {})
            t.same(result, {}, 'Should return empty object for empty input')

            const result2 = getUpdatedPricing(null, {})
            t.same(result2, {}, 'Should handle null pricing')
        })

        t.test('should ignore invalid new prices', async (t) => {
            const originalPricing = { regular_price: 100 }
            const invalidNewPricing = {
                regular_price: 0,
                save_amount: -5,
                list_price: null
            }

            const result = getUpdatedPricing(originalPricing, invalidNewPricing)
            t.equal(result.regularPrice, 100, 'Should ignore zero prices')
            t.equal(result.saveAmount, 0, 'Should ignore negative prices')
        })
    })

    t.test('stripTags function', async (t) => {
        t.test('should remove HTML tags correctly', async (t) => {
            t.equal(stripTags('<p>Hello World</p>'), 'Hello World', 'Should remove simple tags')
            t.equal(stripTags('<div class="test">Content</div>'), 'Content', 'Should remove tags with attributes')
            t.equal(stripTags('<strong>Bold</strong> and <em>italic</em>'), 'Bold and italic', 'Should remove multiple tags')
            t.equal(stripTags('No tags here'), 'No tags here', 'Should not modify text without tags')
            t.equal(stripTags('<script>alert("test")</script>'), 'alert("test")', 'Should remove script tags but keep content')
        })

        t.test('should handle edge cases', async (t) => {
            t.equal(stripTags(''), '', 'Should handle empty string')
            t.equal(stripTags(null), '', 'Should handle null')
            t.equal(stripTags(undefined), '', 'Should handle undefined')
            t.equal(stripTags({}), '', 'Should handle object input')
            t.equal(stripTags(123), '123', 'Should handle number input')
        })

        t.test('should handle malformed HTML', async (t) => {
            t.equal(stripTags('<p>Unclosed tag'), 'Unclosed tag', 'Should handle unclosed tags')
            t.equal(stripTags('< invalid > tag'), ' tag', 'Should handle invalid tags')
        })
    })
})

test('convertToUNBXDFormat function', async (t) => {
    t.test('should convert attributes to UNBXD format', async (t) => {
        // Mock the required modules that convertToUNBXDFormat depends on
        const mockAttributes = {
            make: { make_name: 'Toyota' },
            model: { model_name: 'Camry' },
            brand: { brand_name: 'Toyota' }
        }
        const mockQuery = { page: 1, limit: 10 }

        // This is a basic test - the actual implementation depends on VEHICLE_PARAMS and FILTER_PARAMS
        // which would need to be mocked for complete testing
        const result = convertToUNBXDFormat(mockAttributes, mockQuery)

        t.type(result, 'object', 'Should return an object')
        t.notOk(result.uri, 'Should remove uri parameter')
        t.equal(result.page, 1, 'Should preserve other query parameters')
    })
})