import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import buildApp from './src/app'
import { seedTestData } from './src/test/fixtures/test-data'

test('Debug single integration test', async (t) => {
    let app: any;

    try {
        console.log('Building app...')
        app = await buildApp()
        console.log('App built successfully')

        console.log('Testing API endpoint...')

        // First, let's try to discover what products exist
        console.log('Querying available products...')
        const discoverResponse = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&domain=carparts.com&fields=["sku","brand","attr"]&limit=5'
        })

        console.log('Discovery response status:', discoverResponse.statusCode)
        if (discoverResponse.statusCode === 200) {
            try {
                const discoverBody = JSON.parse(discoverResponse.payload)
                console.log('Available products structure:', Object.keys(discoverBody))
                if (discoverBody.data?.products) {
                    console.log('Available products count:', discoverBody.data.products.length)
                    if (discoverBody.data.products.length > 0) {
                        console.log('First available product:', JSON.stringify(discoverBody.data.products[0], null, 2))
                    }
                }
            } catch (e) {
                console.log('Failed to parse discovery response')
            }
        }

        // Now test the original endpoint
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["1007646","1008164"]&vehicle[year]=2011&vehicle[make]=Honda&vehicle[model]=Civic&domain=carparts.com&fields=["sku","brand","attr"]'
        })

        console.log('Response status:', response.statusCode)
        console.log('Response body length:', response.payload.length)
        console.log('Response body preview:', response.payload.substring(0, 200))

        // Parse and inspect the response
        let body
        try {
            body = JSON.parse(response.payload)
            console.log('Parsed successfully')
            console.log('Response structure:', Object.keys(body))
            if (body.data) {
                console.log('Data structure:', Object.keys(body.data))
                if (body.data.products) {
                    console.log('Products length:', body.data.products.length)
                    console.log('First product:', JSON.stringify(body.data.products[0], null, 2))
                } else {
                    console.log('No products array in response')
                }
            } else {
                console.log('No data property in response')
            }
        } catch (parseError) {
            console.log('JSON parse error:', parseError.message)
        }

        // Try basic assertions
        t.equal(response.statusCode, 200, 'Should return 200 status')

        if (body && body.data && body.data.products) {
            t.equal(body.data.products.length, 2, 'Should return 2 products')
            console.log('Basic assertions passed')
        } else {
            t.fail('Response structure is not as expected')
        }

    } catch (error) {
        console.error('Test error:', error)
        t.fail(`Test failed: ${error.message}`)
    } finally {
        if (app) {
            await app.close()
        }
    }
})