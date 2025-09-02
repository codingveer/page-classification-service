import { type FastifyInstance } from 'fastify'
import { type Test, test } from 'tap'

const pageTypeTests = async (app: FastifyInstance): Promise<void> => {
    test('GET /v3/pageType part', async (t: Test) => {
        const res = await app.inject({
            method : 'GET',
            url : '/v3/pageType?site=carparts.com&request_url=/mirror'
        })
        const body = JSON.parse(res.payload)

        const {status_code = '', page_type = '', attributes = {}} = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'part', 'page_type should be part')
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should be mirror')
    })

    test('GET /v3/pageType make', async (t: Test) => {
        const res = await app.inject({
            method : 'GET',
            url : '/v3/pageType?site=carparts.com&request_url=/toyota'
        })
        const body = JSON.parse(res.payload)

        const {status_code = '', page_type = '', attributes = {}} = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'make', 'page_type should be make')
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.ok(attributes?.make?.make, 'make should exist')
    })

    test('GET /v3/pageType brand', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/bosch'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'brand', 'page_type should be brand')
        t.ok(attributes?.brand, 'attributes should have brand')
        t.ok(attributes?.brand?.brand_id, 'brand_id is missing')
        t.ok(attributes?.brand?.brand_name, 'brand_name is missing')
        t.ok(attributes?.brand?.brand, 'brand is missing')
    })

    test('GET /v3/pageType Top Leval Category', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/headlights-and-lighting'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'category', 'page_type should be category')
        t.ok(attributes?.tlc, 'attributes should have tlc')
        t.ok(attributes?.tlc?.tlc_id, 'tlc_id should exist')
        t.ok(attributes?.tlc?.tlc_category_name, 'tlc_category_name should exist')
        t.ok(attributes?.tlc?.tlc_name, 'tlc_name should exist')
    })

    test('GET /v3/pageType Second Level Category', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/headlights-components-and-accessories'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'category', 'page_type should be category')
        t.ok(attributes?.cat, 'attributes should have cat')
        t.ok(attributes?.cat?.cat_id, 'cat_id should exist')
        t.equal(attributes?.cat?.cat_id, '76', 'cat_id should be 76')
        t.ok(attributes?.cat?.cat_category_name, 'cat_category_name should exist')
        t.equal(attributes?.cat?.cat_category_name, 'Headlights, Components & Accessories', 'cat_category_name should match')
        t.ok(attributes?.cat?.cat_name, 'cat_name should exist')
        t.equal(attributes?.cat?.cat_name, 'headlights-components-and-accessories', 'cat_name should match')
    })

    test('GET /v3/pageType make_part', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/mirror/toyota'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'make_part', 'page_type should be make_part')
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '7', 'make_id should be 7')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Toyota', 'make_name should be Toyota')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'toyota', 'make should be toyota')
    })

    test('GET /v3/pageType brand_part', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/kool-vue/mirror'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'brand_part', 'page_type should be brand_part')
        t.ok(attributes?.brand, 'attributes should have brand')
        t.ok(attributes?.brand?.brand_id, 'brand_id should exist')
        t.equal(attributes?.brand?.brand_id, '402', 'brand_id should be 402')
        t.ok(attributes?.brand?.brand_name, 'brand_name should exist')
        t.equal(attributes?.brand?.brand_name, 'Kool Vue', 'brand_name should be Kool Vue')
        t.ok(attributes?.brand?.brand, 'brand should exist')
        t.equal(attributes?.brand?.brand, 'kool-vue', 'brand should be kool-vue')
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
    })

    test('GET /v3/pageType make_model_part', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/mirror/toyota/camry'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'make_model_part', 'page_type should be make_model_part')
    
        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
    
        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '7', 'make_id should be 7')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Toyota', 'make_name should be Toyota')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'toyota', 'make should be toyota')
    
        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.ok(attributes?.model?.model_id, 'model_id should exist')
        t.equal(attributes?.model?.model_id, '44', 'model_id should be 44')
        t.ok(attributes?.model?.model_name, 'model_name should exist')
        t.equal(attributes?.model?.model_name, 'Camry', 'model_name should be Camry')
        t.ok(attributes?.model?.model, 'model should exist')
        t.equal(attributes?.model?.model, 'camry', 'model should be camry')
    })

    test('GET /v3/pageType year_make_model', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/toyota/camry/2020'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'year_make_model', 'page_type should be year_make_model')
    
        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '7', 'make_id should be 7')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Toyota', 'make_name should be Toyota')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'toyota', 'make should be toyota')
    
        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.ok(attributes?.model?.model_id, 'model_id should exist')
        t.equal(attributes?.model?.model_id, '44', 'model_id should be 44')
        t.ok(attributes?.model?.model_name, 'model_name should exist')
        t.equal(attributes?.model?.model_name, 'Camry', 'model_name should be Camry')
        t.ok(attributes?.model?.model, 'model should exist')
        t.equal(attributes?.model?.model, 'camry', 'model should be camry')
    
        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.ok(attributes?.year?.year_id, 'year_id should exist')
        t.equal(attributes?.year?.year_id, '121', 'year_id should be 121')
        t.ok(attributes?.year?.year, 'year should exist')
        t.equal(attributes?.year?.year, '2020', 'year should be 2020')
    })

    test('GET /v3/pageType sku', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/mirror/kool-vue/gm59r'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'sku', 'page_type should be sku')
    
        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
    
        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.ok(attributes?.brand?.brand_id, 'brand_id should exist')
        t.equal(attributes?.brand?.brand_id, '402', 'brand_id should be 402')
        t.ok(attributes?.brand?.brand_name, 'brand_name should exist')
        t.equal(attributes?.brand?.brand_name, 'Kool Vue', 'brand_name should be Kool Vue')
        t.ok(attributes?.brand?.brand, 'brand should exist')
        t.equal(attributes?.brand?.brand, 'kool-vue', 'brand should be kool-vue')
    
        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.ok(attributes?.sku?.product_id, 'product_id should exist')
        t.equal(attributes?.sku?.product_id, '232884', 'product_id should be 232884')
        t.ok(attributes?.sku?.sku, 'sku should exist')
        t.equal(attributes?.sku?.sku, 'GM59R', 'sku should be GM59R')
    })

    test('GET /v3/pageType year_make_model_part', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/mirror/toyota/camry/2020'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'year_make_model_part', 'page_type should be year_make_model_part')
    
        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
    
        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '7', 'make_id should be 7')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Toyota', 'make_name should be Toyota')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'toyota', 'make should be toyota')
    
        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.ok(attributes?.model?.model_id, 'model_id should exist')
        t.equal(attributes?.model?.model_id, '44', 'model_id should be 44')
        t.ok(attributes?.model?.model_name, 'model_name should exist')
        t.equal(attributes?.model?.model_name, 'Camry', 'model_name should be Camry')
        t.ok(attributes?.model?.model, 'model should exist')
        t.equal(attributes?.model?.model, 'camry', 'model should be camry')
    
        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.ok(attributes?.year?.year_id, 'year_id should exist')
        t.equal(attributes?.year?.year_id, '121', 'year_id should be 121')
        t.ok(attributes?.year?.year, 'year should exist')
        t.equal(attributes?.year?.year, '2020', 'year should be 2020')
    })

    test('GET /v3/pageType mm_bp_sku', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/honda/civic/kool-vue/mirror/ho02er'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'mm_bp_sku', 'page_type should be mm_bp_sku')
    
        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '12', 'make_id should be 12')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Honda', 'make_name should be Honda')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'honda', 'make should be honda')
    
        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.ok(attributes?.model?.model_id, 'model_id should exist')
        t.equal(attributes?.model?.model_id, '55', 'model_id should be 55')
        t.ok(attributes?.model?.model_name, 'model_name should exist')
        t.equal(attributes?.model?.model_name, 'Civic', 'model_name should be Civic')
        t.ok(attributes?.model?.model, 'model should exist')
        t.equal(attributes?.model?.model, 'civic', 'model should be civic')
    
        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.ok(attributes?.brand?.brand_id, 'brand_id should exist')
        t.equal(attributes?.brand?.brand_id, '402', 'brand_id should be 402')
        t.ok(attributes?.brand?.brand_name, 'brand_name should exist')
        t.equal(attributes?.brand?.brand_name, 'Kool Vue', 'brand_name should be Kool Vue')
        t.ok(attributes?.brand?.brand, 'brand should exist')
        t.equal(attributes?.brand?.brand, 'kool-vue', 'brand should be kool-vue')
    
        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
    
        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.ok(attributes?.sku?.product_id, 'product_id should exist')
        t.equal(attributes?.sku?.product_id, '10358773', 'product_id should be 10358773')
        t.ok(attributes?.sku?.sku, 'sku should exist')
        t.equal(attributes?.sku?.sku, 'HO02ER', 'sku should be HO02ER')
    })

    test('GET /v3/pageType mm_yb_sku', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/honda/civic/kool-vue/2010/ho02er'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'mm_yb_sku', 'page_type should be mm_yb_sku')
    
        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '12', 'make_id should be 12')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Honda', 'make_name should be Honda')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'honda', 'make should be honda')
    
        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.ok(attributes?.model?.model_id, 'model_id should exist')
        t.equal(attributes?.model?.model_id, '55', 'model_id should be 55')
        t.ok(attributes?.model?.model_name, 'model_name should exist')
        t.equal(attributes?.model?.model_name, 'Civic', 'model_name should be Civic')
        t.ok(attributes?.model?.model, 'model should exist')
        t.equal(attributes?.model?.model, 'civic', 'model should be civic')
    
        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.ok(attributes?.brand?.brand_id, 'brand_id should exist')
        t.equal(attributes?.brand?.brand_id, '402', 'brand_id should be 402')
        t.ok(attributes?.brand?.brand_name, 'brand_name should exist')
        t.equal(attributes?.brand?.brand_name, 'Kool Vue', 'brand_name should be Kool Vue')
        t.ok(attributes?.brand?.brand, 'brand should exist')
        t.equal(attributes?.brand?.brand, 'kool-vue', 'brand should be kool-vue')
    
        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.ok(attributes?.year?.year_id, 'year_id should exist')
        t.equal(attributes?.year?.year_id, '111', 'year_id should be 111')
        t.ok(attributes?.year?.year, 'year should exist')
        t.equal(attributes?.year?.year, '2010', 'year should be 2010')
    
        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.ok(attributes?.sku?.product_id, 'product_id should exist')
        t.equal(attributes?.sku?.product_id, '10358773', 'product_id should be 10358773')
        t.ok(attributes?.sku?.sku, 'sku should exist')
        t.equal(attributes?.sku?.sku, 'HO02ER', 'sku should be HO02ER')
    })

    test('GET /v3/pageType ymm_sku Year + Make + Model + Part + Brand + SKU', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/2020/toyota/camry/mirror/kool-vue/ty250er'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'ymm_sku', 'page_type should be ymm_sku')
    
        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.ok(attributes?.year?.year_id, 'year_id should exist')
        t.equal(attributes?.year?.year_id, '121', 'year_id should be 121')
        t.ok(attributes?.year?.year, 'year should exist')
        t.equal(attributes?.year?.year, '2020', 'year should be 2020')
    
        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '7', 'make_id should be 7')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Toyota', 'make_name should be Toyota')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'toyota', 'make should be toyota')
    
        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.ok(attributes?.model?.model_id, 'model_id should exist')
        t.equal(attributes?.model?.model_id, '44', 'model_id should be 44')
        t.ok(attributes?.model?.model_name, 'model_name should exist')
        t.equal(attributes?.model?.model_name, 'Camry', 'model_name should be Camry')
        t.ok(attributes?.model?.model, 'model should exist')
        t.equal(attributes?.model?.model, 'camry', 'model should be camry')
    
        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
    
        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.ok(attributes?.brand?.brand_id, 'brand_id should exist')
        t.equal(attributes?.brand?.brand_id, '402', 'brand_id should be 402')
        t.ok(attributes?.brand?.brand_name, 'brand_name should exist')
        t.equal(attributes?.brand?.brand_name, 'Kool Vue', 'brand_name should be Kool Vue')
        t.ok(attributes?.brand?.brand, 'brand should exist')
        t.equal(attributes?.brand?.brand, 'kool-vue', 'brand should be kool-vue')
    
        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.ok(attributes?.sku?.product_id, 'product_id should exist')
        t.equal(attributes?.sku?.product_id, '13338951', 'product_id should be 13338951')
        t.ok(attributes?.sku?.sku, 'sku should exist')
        t.equal(attributes?.sku?.sku, 'TY250ER', 'sku should be TY250ER')
    })

    test('GET /v3/pageType ymms_sku Year + Make + Model + Submodel + Part + Brand + SKU', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/2020/toyota/camry/xle/mirror/kool-vue/ty250er'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'ymms_sku', 'page_type should be ymms_sku')
    
        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.ok(attributes?.year?.year_id, 'year_id should exist')
        t.equal(attributes?.year?.year_id, '121', 'year_id should be 121')
        t.ok(attributes?.year?.year, 'year should exist')
        t.equal(attributes?.year?.year, '2020', 'year should be 2020')
    
        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '7', 'make_id should be 7')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Toyota', 'make_name should be Toyota')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'toyota', 'make should be toyota')
    
        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.ok(attributes?.model?.model_id, 'model_id should exist')
        t.equal(attributes?.model?.model_id, '44', 'model_id should be 44')
        t.ok(attributes?.model?.model_name, 'model_name should exist')
        t.equal(attributes?.model?.model_name, 'Camry', 'model_name should be Camry')
        t.ok(attributes?.model?.model, 'model should exist')
        t.equal(attributes?.model?.model, 'camry', 'model should be camry')
    
        // Validate submodel attributes
        t.ok(attributes?.submodel, 'attributes should have submodel')
        t.ok(attributes?.submodel?.submodel_id, 'submodel_id should exist')
        t.equal(attributes?.submodel?.submodel_id, '25', 'submodel_id should be 25')
        t.ok(attributes?.submodel?.submodel_name, 'submodel_name should exist')
        t.equal(attributes?.submodel?.submodel_name, 'XLE', 'submodel_name should be XLE')
        t.ok(attributes?.submodel?.submodel, 'submodel should exist')
        t.equal(attributes?.submodel?.submodel, 'xle', 'submodel should be xle')
    
        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
    
        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.ok(attributes?.brand?.brand_id, 'brand_id should exist')
        t.equal(attributes?.brand?.brand_id, '402', 'brand_id should be 402')
        t.ok(attributes?.brand?.brand_name, 'brand_name should exist')
        t.equal(attributes?.brand?.brand_name, 'Kool Vue', 'brand_name should be Kool Vue')
        t.ok(attributes?.brand?.brand, 'brand should exist')
        t.equal(attributes?.brand?.brand, 'kool-vue', 'brand should be kool-vue')
    
        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.ok(attributes?.sku?.product_id, 'product_id should exist')
        t.equal(attributes?.sku?.product_id, '13338951', 'product_id should be 13338951')
        t.ok(attributes?.sku?.sku, 'sku should exist')
        t.equal(attributes?.sku?.sku, 'TY250ER', 'sku should be TY250ER')
    })

    test('GET /v3/pageType ymms_sku Make + Model + Brand + Part + Year + Submodel + SKU', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/toyota/camry/kool-vue/mirror/2020/xle/ty250er'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'ymms_sku', 'page_type should be ymms_sku')
    
        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '7', 'make_id should be 7')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Toyota', 'make_name should be Toyota')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'toyota', 'make should be toyota')
    
        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.ok(attributes?.model?.model_id, 'model_id should exist')
        t.equal(attributes?.model?.model_id, '44', 'model_id should be 44')
        t.ok(attributes?.model?.model_name, 'model_name should exist')
        t.equal(attributes?.model?.model_name, 'Camry', 'model_name should be Camry')
        t.ok(attributes?.model?.model, 'model should exist')
        t.equal(attributes?.model?.model, 'camry', 'model should be camry')
    
        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.ok(attributes?.brand?.brand_id, 'brand_id should exist')
        t.equal(attributes?.brand?.brand_id, '402', 'brand_id should be 402')
        t.ok(attributes?.brand?.brand_name, 'brand_name should exist')
        t.equal(attributes?.brand?.brand_name, 'Kool Vue', 'brand_name should be Kool Vue')
        t.ok(attributes?.brand?.brand, 'brand should exist')
        t.equal(attributes?.brand?.brand, 'kool-vue', 'brand should be kool-vue')
    
        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
    
        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.ok(attributes?.year?.year_id, 'year_id should exist')
        t.equal(attributes?.year?.year_id, '121', 'year_id should be 121')
        t.ok(attributes?.year?.year, 'year should exist')
        t.equal(attributes?.year?.year, '2020', 'year should be 2020')
    
        // Validate submodel attributes
        t.ok(attributes?.submodel, 'attributes should have submodel')
        t.ok(attributes?.submodel?.submodel_id, 'submodel_id should exist')
        t.equal(attributes?.submodel?.submodel_id, '25', 'submodel_id should be 25')
        t.ok(attributes?.submodel?.submodel_name, 'submodel_name should exist')
        t.equal(attributes?.submodel?.submodel_name, 'XLE', 'submodel_name should be XLE')
        t.ok(attributes?.submodel?.submodel, 'submodel should exist')
        t.equal(attributes?.submodel?.submodel, 'xle', 'submodel should be xle')
    
        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.ok(attributes?.sku?.product_id, 'product_id should exist')
        t.equal(attributes?.sku?.product_id, '13338951', 'product_id should be 13338951')
        t.ok(attributes?.sku?.sku, 'sku should exist')
        t.equal(attributes?.sku?.sku, 'TY250ER', 'sku should be TY250ER')
    })

    test('GET /v3/pageType ymmse_sku Year + Make + Model + Submodel + Engine + Part + Brand + SKU', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/2020/toyota/camry/xle/4_Cyl_1-dot-5L/mirror/kool-vue/ty250er'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'ymmse_sku', 'page_type should be ymmse_sku')
    
        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.ok(attributes?.year?.year_id, 'year_id should exist')
        t.equal(attributes?.year?.year_id, '121', 'year_id should be 121')
        t.ok(attributes?.year?.year, 'year should exist')
        t.equal(attributes?.year?.year, '2020', 'year should be 2020')
    
        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '7', 'make_id should be 7')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Toyota', 'make_name should be Toyota')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'toyota', 'make should be toyota')
    
        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.ok(attributes?.model?.model_id, 'model_id should exist')
        t.equal(attributes?.model?.model_id, '44', 'model_id should be 44')
        t.ok(attributes?.model?.model_name, 'model_name should exist')
        t.equal(attributes?.model?.model_name, 'Camry', 'model_name should be Camry')
        t.ok(attributes?.model?.model, 'model should exist')
        t.equal(attributes?.model?.model, 'camry', 'model should be camry')
    
        // Validate submodel attributes
        t.ok(attributes?.submodel, 'attributes should have submodel')
        t.ok(attributes?.submodel?.submodel_id, 'submodel_id should exist')
        t.equal(attributes?.submodel?.submodel_id, '25', 'submodel_id should be 25')
        t.ok(attributes?.submodel?.submodel_name, 'submodel_name should exist')
        t.equal(attributes?.submodel?.submodel_name, 'XLE', 'submodel_name should be XLE')
        t.ok(attributes?.submodel?.submodel, 'submodel should exist')
        t.equal(attributes?.submodel?.submodel, 'xle', 'submodel should be xle')
    
        // Validate engine attributes
        t.ok(attributes?.engine, 'attributes should have engine')
        t.ok(attributes?.engine?.engine_id, 'engine_id should exist')
        t.ok(attributes?.engine?.cylinders, 'cylinders should exist')
        t.equal(attributes?.engine?.cylinders, '4', 'cylinders should be 4')
        t.ok(attributes?.engine?.liter, 'liter should exist')
        t.equal(attributes?.engine?.liter, '1.5', 'liter should be 1.5')
    
        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
    
        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.ok(attributes?.brand?.brand_id, 'brand_id should exist')
        t.equal(attributes?.brand?.brand_id, '402', 'brand_id should be 402')
        t.ok(attributes?.brand?.brand_name, 'brand_name should exist')
        t.equal(attributes?.brand?.brand_name, 'Kool Vue', 'brand_name should be Kool Vue')
        t.ok(attributes?.brand?.brand, 'brand should exist')
        t.equal(attributes?.brand?.brand, 'kool-vue', 'brand should be kool-vue')
    
        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.ok(attributes?.sku?.product_id, 'product_id should exist')
        t.equal(attributes?.sku?.product_id, '13338951', 'product_id should be 13338951')
        t.ok(attributes?.sku?.sku, 'sku should exist')
        t.equal(attributes?.sku?.sku, 'TY250ER', 'sku should be TY250ER')
    })

    test('GET /v3/pageType ymmse_sku Make + Model + Brand + Part + Year + Submodel + Engine + SKU', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/toyota/camry/kool-vue/mirror/2020/xle/4_Cyl_1-dot-5L/TY250ER'
        })
        const body = JSON.parse(res.payload)
    
        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'ymmse_sku', 'page_type should be ymmse_sku')
    
        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.ok(attributes?.make?.make_id, 'make_id should exist')
        t.equal(attributes?.make?.make_id, '7', 'make_id should be 7')
        t.ok(attributes?.make?.make_name, 'make_name should exist')
        t.equal(attributes?.make?.make_name, 'Toyota', 'make_name should be Toyota')
        t.ok(attributes?.make?.make, 'make should exist')
        t.equal(attributes?.make?.make, 'toyota', 'make should be toyota')
    
        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.ok(attributes?.model?.model_id, 'model_id should exist')
        t.equal(attributes?.model?.model_id, '44', 'model_id should be 44')
        t.ok(attributes?.model?.model_name, 'model_name should exist')
        t.equal(attributes?.model?.model_name, 'Camry', 'model_name should be Camry')
        t.ok(attributes?.model?.model, 'model should exist')
        t.equal(attributes?.model?.model, 'camry', 'model should be camry')
    
        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.ok(attributes?.brand?.brand_id, 'brand_id should exist')
        t.equal(attributes?.brand?.brand_id, '402', 'brand_id should be 402')
        t.ok(attributes?.brand?.brand_name, 'brand_name should exist')
        t.equal(attributes?.brand?.brand_name, 'Kool Vue', 'brand_name should be Kool Vue')
        t.ok(attributes?.brand?.brand, 'brand should exist')
        t.equal(attributes?.brand?.brand, 'kool-vue', 'brand should be kool-vue')
    
        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.ok(attributes?.part?.part_id, 'part_id should exist')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.ok(attributes?.part?.part_name, 'part_name should exist')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.ok(attributes?.part?.part, 'part should exist')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')
    
        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.ok(attributes?.year?.year_id, 'year_id should exist')
        t.equal(attributes?.year?.year_id, '121', 'year_id should be 121')
        t.ok(attributes?.year?.year, 'year should exist')
        t.equal(attributes?.year?.year, '2020', 'year should be 2020')
    
        // Validate submodel attributes
        t.ok(attributes?.submodel, 'attributes should have submodel')
        t.ok(attributes?.submodel?.submodel_id, 'submodel_id should exist')
        t.equal(attributes?.submodel?.submodel_id, '25', 'submodel_id should be 25')
        t.ok(attributes?.submodel?.submodel_name, 'submodel_name should exist')
        t.equal(attributes?.submodel?.submodel_name, 'XLE', 'submodel_name should be XLE')
        t.ok(attributes?.submodel?.submodel, 'submodel should exist')
        t.equal(attributes?.submodel?.submodel, 'xle', 'submodel should be xle')
    
        // Validate engine attributes
        t.ok(attributes?.engine, 'attributes should have engine')
        t.ok(attributes?.engine?.engine_id, 'engine_id should exist')
        t.ok(attributes?.engine?.cylinders, 'cylinders should exist')
        t.equal(attributes?.engine?.cylinders, '4', 'cylinders should be 4')
        t.ok(attributes?.engine?.liter, 'liter should exist')
        t.equal(attributes?.engine?.liter, '1.5', 'liter should be 1.5')
    
        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.ok(attributes?.sku?.product_id, 'product_id should exist')
        t.equal(attributes?.sku?.product_id, '13338951', 'product_id should be 13338951')
        t.ok(attributes?.sku?.sku, 'sku should exist')
        t.equal(attributes?.sku?.sku, 'TY250ER', 'sku should be TY250ER')
    })

    test('GET /v3/pageType Single param has 2 different type of data (aries) | 2 Params with same type (Aries and superwinch both are brand)', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/details/dodge/aries/superwinch/traction_boards/1982/s492598.html'
        })
        const body = JSON.parse(res.payload)

        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'ymm_sku', 'page_type should be ymm_sku')

        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.equal(attributes?.make?.make_id, '24', 'make_id should be 24')
        t.equal(attributes?.make?.make_name, 'Dodge', 'make_name should be Dodge')
        t.equal(attributes?.make?.make, 'dodge', 'make should be dodge')

        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.equal(attributes?.model?.model_id, '161', 'model_id should be 161')
        t.equal(attributes?.model?.model_name, 'Aries', 'model_name should be Aries')
        t.equal(attributes?.model?.model, 'aries', 'model should be aries')

        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.equal(attributes?.brand?.brand_id, '737', 'brand_id should be 737')
        t.equal(attributes?.brand?.brand_name, 'Superwinch', 'brand_name should be Superwinch')
        t.equal(attributes?.brand?.brand, 'superwinch', 'brand should be superwinch')

        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.equal(attributes?.part?.part_id, '11966', 'part_id should be 11966')
        t.equal(attributes?.part?.part_name, 'Traction Boards', 'part_name should be Traction Boards')
        t.equal(attributes?.part?.part, 'traction-boards', 'part should be traction-boards')

        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.equal(attributes?.year?.year_id, '83', 'year_id should be 83')
        t.equal(attributes?.year?.year, '1982', 'year should be 1982')

        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.equal(attributes?.sku?.product_id, '16844969', 'product_id should be 16844969')
        t.equal(attributes?.sku?.sku, 'S492598', 'sku should be S492598')
    })

    test('GET /v3/pageType URL with Brand and Model with same value | 2 Params with same value', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/details/Dodge/Aries/Aries/Running_Board_Mounting_Kit/1982/ARS2055162.html'
        })
        const body = JSON.parse(res.payload)

        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'ymm_sku', 'page_type should be ymm_sku')

        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.equal(attributes?.make?.make_id, '24', 'make_id should be 24')
        t.equal(attributes?.make?.make_name, 'Dodge', 'make_name should be Dodge')
        t.equal(attributes?.make?.make, 'dodge', 'make should be dodge')

        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.equal(attributes?.model?.model_id, '161', 'model_id should be 161')
        t.equal(attributes?.model?.model_name, 'Aries', 'model_name should be Aries')
        t.equal(attributes?.model?.model, 'aries', 'model should be aries')

        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.equal(attributes?.brand?.brand_id, '68', 'brand_id should be 68')
        t.equal(attributes?.brand?.brand_name, 'Aries', 'brand_name should be Aries')
        t.equal(attributes?.brand?.brand, 'aries', 'brand should be aries')

        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.equal(attributes?.part?.part_id, '3047', 'part_id should be 3047')
        t.equal(attributes?.part?.part_name, 'Running Board Mounting Kit', 'part_name should be Running Board Mounting Kit')
        t.equal(attributes?.part?.part, 'running-board-mounting-kit', 'part should be running-board-mounting-kit')

        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.equal(attributes?.year?.year_id, '83', 'year_id should be 83')
        t.equal(attributes?.year?.year, '1982', 'year should be 1982')

        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.equal(attributes?.sku?.product_id, '19153048', 'product_id should be 19153048')
        t.equal(attributes?.sku?.sku, 'ARS2055162', 'sku should be ARS2055162')
    })

    test('GET /v3/pageType SKU page for Lakewood | lakewood returns 2 docs | same param returns brand and sub model', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&apikey=anzhbnJvaXVz&request_url=/transmission-mount/lakewood/l1324350'
        })
        const body = JSON.parse(res.payload)

        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'sku', 'page_type should be sku')

        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.equal(attributes?.brand?.brand_id, '416', 'brand_id should be 416')
        t.equal(attributes?.brand?.brand_name, 'Lakewood', 'brand_name should be Lakewood')
        t.equal(attributes?.brand?.brand, 'lakewood', 'brand should be lakewood')

        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.equal(attributes?.part?.part_id, '3898', 'part_id should be 3898')
        t.equal(attributes?.part?.part_name, 'Transmission Mount', 'part_name should be Transmission Mount')
        t.equal(attributes?.part?.part, 'transmission-mount', 'part should be transmission-mount')

        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.equal(attributes?.sku?.product_id, '262581', 'product_id should be 262581')
        t.equal(attributes?.sku?.sku, 'L1324350', 'sku should be L1324350')
    })

    test('GET /v3/pageType | Medallion as model | Medallion can be Model and Submodel', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/details/Eagle/Medallion/KC_Hilites/Fog_Light_Cover/1988/K135319.html'
        })
        const body = JSON.parse(res.payload)

        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'ymm_sku', 'page_type should be ymm_sku')

        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.equal(attributes?.make?.make_id, '31', 'make_id should be 31')
        t.equal(attributes?.make?.make_name, 'Eagle', 'make_name should be Eagle')
        t.equal(attributes?.make?.make, 'eagle', 'make should be eagle')

        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.equal(attributes?.model?.model_id, '1025', 'model_id should be 1025')
        t.equal(attributes?.model?.model_name, 'Medallion', 'model_name should be Medallion')
        t.equal(attributes?.model?.model, 'medallion', 'model should be medallion')

        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.equal(attributes?.brand?.brand_id, '384', 'brand_id should be 384')
        t.equal(attributes?.brand?.brand_name, 'KC Hilites', 'brand_name should be KC Hilites')
        t.equal(attributes?.brand?.brand, 'kc-hilites', 'brand should be kc-hilites')

        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.equal(attributes?.part?.part_id, '8264', 'part_id should be 8264')
        t.equal(attributes?.part?.part_name, 'Fog Light Cover', 'part_name should be Fog Light Cover')
        t.equal(attributes?.part?.part, 'fog-light-cover', 'part should be fog-light-cover')

        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.equal(attributes?.year?.year_id, '89', 'year_id should be 89')
        t.equal(attributes?.year?.year, '1988', 'year should be 1988')

        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.equal(attributes?.sku?.product_id, '16841162', 'product_id should be 16841162')
        t.equal(attributes?.sku?.sku, 'K135319', 'sku should be K135319')
    })

    test('GET /v3/pageType | Medallion as sub model | Medallion can be Model and Submodel', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/details/Chrysler/LeBaron/KC_Hilites/Fog_Light_Cover/1978/Medallion/K135319.html'
        })
        const body = JSON.parse(res.payload)

        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'ymms_sku', 'page_type should be ymms_sku')

        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.equal(attributes?.make?.make_id, '23', 'make_id should be 23')
        t.equal(attributes?.make?.make_name, 'Chrysler', 'make_name should be Chrysler')
        t.equal(attributes?.make?.make, 'chrysler', 'make should be chrysler')

        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.equal(attributes?.model?.model_id, '159', 'model_id should be 159')
        t.equal(attributes?.model?.model_name, 'LeBaron', 'model_name should be LeBaron')
        t.equal(attributes?.model?.model, 'lebaron', 'model should be lebaron')

        // Validate submodel attributes
        t.ok(attributes?.submodel, 'attributes should have submodel')
        t.equal(attributes?.submodel?.submodel_id, '538', 'submodel_id should be 538')
        t.equal(attributes?.submodel?.submodel_name, 'Medallion', 'submodel_name should be Medallion')
        t.equal(attributes?.submodel?.submodel, 'medallion', 'submodel should be medallion')

        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.equal(attributes?.brand?.brand_id, '384', 'brand_id should be 384')
        t.equal(attributes?.brand?.brand_name, 'KC Hilites', 'brand_name should be KC Hilites')
        t.equal(attributes?.brand?.brand, 'kc-hilites', 'brand should be kc-hilites')

        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.equal(attributes?.part?.part_id, '8264', 'part_id should be 8264')
        t.equal(attributes?.part?.part_name, 'Fog Light Cover', 'part_name should be Fog Light Cover')
        t.equal(attributes?.part?.part, 'fog-light-cover', 'part should be fog-light-cover')

        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.equal(attributes?.year?.year_id, '79', 'year_id should be 79')
        t.equal(attributes?.year?.year, '1978', 'year should be 1978')

        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.equal(attributes?.sku?.product_id, '16841162', 'product_id should be 16841162')
        t.equal(attributes?.sku?.sku, 'K135319', 'sku should be K135319')
    })

    test('GET /v3/pageType Univ PDP page', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/details/Univ/Curt/Cargo_Carrier/CUR18110'
        })
        const body = JSON.parse(res.payload)

        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'univ_sku', 'page_type should be univ_sku')

        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.equal(attributes?.brand?.brand_id, '954', 'brand_id should be 954')
        t.equal(attributes?.brand?.brand_name, 'Curt', 'brand_name should be Curt')
        t.equal(attributes?.brand?.brand, 'curt', 'brand should be curt')

        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.equal(attributes?.part?.part_id, '5510', 'part_id should be 5510')
        t.equal(attributes?.part?.part_name, 'Cargo Carrier', 'part_name should be Cargo Carrier')
        t.equal(attributes?.part?.part, 'cargo-carrier', 'part should be cargo-carrier')

        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.equal(attributes?.sku?.product_id, '13179123', 'product_id should be 13179123')
        t.equal(attributes?.sku?.sku, 'CUR18110', 'sku should be CUR18110')
    })

    test('GET /v3/pageType invalid param returns 404 error', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/mirror/test'
        })
        const body = JSON.parse(res.payload)

        t.equal(res.statusCode, 200, 'statusCode should be 200 (Fastify always returns 200)')
        t.ok(body.results?.error, 'should have error object')
        t.equal(body.results.error.status_code, 404, 'error status_code should be 404')
    })

    test('GET /v3/pageType PDP page with year range', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/details/Chevrolet/Silverado_1500/Kool_Vue/Mirror/2007-2009/LTZ/CV39EL'
        })
        const body = JSON.parse(res.payload)

        const { status_code = '', page_type = '', attributes = {} } = body.results
        t.equal(res.statusCode, 200, 'statusCode should be 200')
        t.equal(status_code, 200, 'status_code should be 200')
        t.equal(page_type, 'ymms_sku', 'page_type should be ymms_sku')

        // Validate make attributes
        t.ok(attributes?.make, 'attributes should have make')
        t.equal(attributes?.make?.make_id, '16', 'make_id should be 16')
        t.equal(attributes?.make?.make_name, 'Chevrolet', 'make_name should be Chevrolet')
        t.equal(attributes?.make?.make, 'chevrolet', 'make should be chevrolet')

        // Validate model attributes
        t.ok(attributes?.model, 'attributes should have model')
        t.equal(attributes?.model?.model_id, '433', 'model_id should be 433')
        t.equal(attributes?.model?.model_name, 'Silverado 1500', 'model_name should be Silverado 1500')
        t.equal(attributes?.model?.model, 'silverado-1500', 'model should be silverado-1500')

        // Validate submodel attributes
        t.ok(attributes?.submodel, 'attributes should have submodel')
        t.equal(attributes?.submodel?.submodel_id, '151', 'submodel_id should be 151')
        t.equal(attributes?.submodel?.submodel_name, 'LTZ', 'submodel_name should be LTZ')
        t.equal(attributes?.submodel?.submodel, 'ltz', 'submodel should be ltz')

        // Validate brand attributes
        t.ok(attributes?.brand, 'attributes should have brand')
        t.equal(attributes?.brand?.brand_id, '402', 'brand_id should be 402')
        t.equal(attributes?.brand?.brand_name, 'Kool Vue', 'brand_name should be Kool Vue')
        t.equal(attributes?.brand?.brand, 'kool-vue', 'brand should be kool-vue')

        // Validate part attributes
        t.ok(attributes?.part, 'attributes should have part')
        t.equal(attributes?.part?.part_id, '2453', 'part_id should be 2453')
        t.equal(attributes?.part?.part_name, 'Mirror', 'part_name should be Mirror')
        t.equal(attributes?.part?.part, 'mirror', 'part should be mirror')

        // Validate year attributes
        t.ok(attributes?.year, 'attributes should have year')
        t.equal(attributes?.year?.year_id, '108', 'year_id should be 108')
        t.equal(attributes?.year?.year, '2007-2009', 'year should be 2007-2009')

        // Validate sku attributes
        t.ok(attributes?.sku, 'attributes should have sku')
        t.equal(attributes?.sku?.product_id, '177672', 'product_id should be 177672')
        t.equal(attributes?.sku?.sku, 'CV39EL', 'sku should be CV39EL')
    })

    test('GET /v3/pageType invalid model for make returns 404 error', async (t: Test) => {
        const res = await app.inject({
            method: 'GET',
            url: '/v3/pageType?site=carparts.com&request_url=/details/Nissan/Civic/TrueDrive/Shock_Absorber_and_Strut_Assembly/2003/XE/4_Cyl_2-dot-4L/REPN280317.html'
        })
        const body = JSON.parse(res.payload)

        t.equal(res.statusCode, 200, 'statusCode should be 200 (Fastify always returns 200)')
        t.ok(body.results?.error, 'should have error object')
        t.equal(body.results.error.status_code, 404, 'error status_code should be 404')
    })
}

export default pageTypeTests
