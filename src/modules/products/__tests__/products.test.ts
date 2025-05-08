import { type FastifyInstance } from 'fastify'
import { type Test, test } from 'tap'

const pdpTests = async (app: FastifyInstance): Promise<void> => {
    test('GET /v2/product getMultipleProducts with vehicle info', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["232925","313783"]&vehicle[year]=2010&vehicle[make]=Jeep&vehicle[model]=Commander&domain=carparts.com&fields=["sku","brand","attr"]'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)
        t.ok(body.data.products)
        t.equal(body.data.products.length, 2)
    })

    test('GET /v2/product getProductDetails with vehicle info', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&vehicle[year]=2011&vehicle[make]=Honda&vehicle[model]=Civic&domain=carparts.com&sku=HD43ER&brand=Kool Vue'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)
        t.equal(body.data.products.length, 1)
    })

    test('GET /v2/product selectedVehicle fields should match', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&vehicle[year]=2011&vehicle[make]=Honda&vehicle[model]=Civic&domain=carparts.com&sku=HD43ER&brand=Kool Vue'
        })

        const body = JSON.parse(response.payload)
        const product = body.data.products[0]

        t.equal(response.statusCode, 200)
        t.same(product.selectedVehicle, { year: '2011', make: 'Honda', model: 'Civic' })
    })

    test('GET /v2/product response should have specific sku and brand', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&vehicle[year]=2010&vehicle[make]=Jeep&vehicle[model]=Commander&domain=carparts.com&sku=HD43ER&brand=Kool Vue'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)
        t.equal(body.data.products.length, 1)
        for (const product of body.data.products) {
            t.equal(product.sku, 'HD43ER')
            t.equal(product.brand, 'Kool Vue')
        }
    })

    test('selectedVehicle should not exist without vehicle info (getProductDetails)', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&sku=HD43EL&brand=Kool%20Vue&domain=carparts.com&&fields=["sku","brand","attr"]'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)
        t.equal(body.data.products.length, 1)
        t.notOk(body.data.products[0].selectedVehicle)
    })

    test('selectedVehicle should not exist without vehicle info (getMultipleProducts)', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["232925","313783"]&domain=carparts.com&fields=["sku","brand","attr"]'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)
        t.equal(body.data.products.length, 2)
        for (const product of body.data.products) {
            t.notOk(product.selectedVehicle)
        }
    })

    test('component SKU should return SET/KIT skus if isKit = 0', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&sku=D281504&brand=TrueDrive&domain=cp'
        })

        const body = JSON.parse(response.payload)
        const product = body.data.products[0]

        t.equal(response.statusCode, 200)
        t.equal(body.data.products.length, 1)
        t.equal(product.isKit, 0)
        t.ok(Array.isArray(product.setKitProductIds))
        t.ok(product.setKitProductIds.length > 0)
    })

    test('non-component SKU returns empty setKitProductIds', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&brand=Bestop&sku=D343943415&domain=cp'
        })

        const body = JSON.parse(response.payload)
        const product = body.data.products[0]

        t.equal(response.statusCode, 200)
        t.equal(body.data.products.length, 1)
        t.equal(product.isKit, 0)
        t.same(product.setKitProductIds, [])
    })
}

export default pdpTests
