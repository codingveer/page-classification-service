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
        t.equal(attributes?.engine?.engine_id, '67', 'engine_id should be 67')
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
        t.equal(attributes?.engine?.engine_id, '67', 'engine_id should be 67')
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
}

export default pageTypeTests
