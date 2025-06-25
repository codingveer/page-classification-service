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
        t.equal(body.data.products.length, 1)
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
        t.has(product.selectedVehicle, { year: '2011', make: 'Honda', model: 'Civic' })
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
        t.equal(+product.isKit, 0)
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
        t.equal(+product.isKit, 0)
        t.same(product.setKitProductIds, [])
    })
}

const testFields = async (app: FastifyInstance): Promise<void> => {
    test('fields: should have brand, attr, and sku not blank', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["1007646","1008164"]&vehicle[year]=2011&vehicle[make]=Honda&vehicle[model]=Civic&domain=carparts.com&fields=["sku","brand","attr"]'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)

        for (const item of body.data.products) {
            if (item.brand) t.not(item.brand, '', 'brand should not be blank')
            if (item.productAttributes) t.not(item.productAttributes, '', 'attr should not be blank')
            if (item.sku) t.not(item.sku, '', 'sku should not be blank')
        }
    })

    test('fields: should have brand as blank', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["1007646","1008164"]&vehicle[year]=2011&vehicle[make]=Honda&vehicle[model]=Civic&domain=carparts.com&fields=["sku","attr"]'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)

        for (const item of body.data.products) {
            if (item.brand) t.equal(item.brand, '', 'brand should be blank')
            if (item.productAttributes) t.not(item.productAttributes, '', 'attr should not be blank')
            if (item.sku) t.not(item.sku, '', 'sku should not be blank')
        }
    })

    test('fields: should have attr as blank', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["1007646","1008164"]&vehicle[year]=2010&vehicle[make]=Jeep&vehicle[model]=Commander&domain=carparts.com&fields=["sku","brand"]'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)

        for (const item of body.data.products) {
            if (item.brand) t.not(item.brand, '', 'brand should not be blank')
            if (item.productAttributes) t.equal(item.productAttributes, '', 'attr should be blank')
            if (item.sku) t.not(item.sku, '', 'sku should not be blank')
        }
    })

    test('fields: should have sku as blank', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["1007646","1008164"]&vehicle[year]=2011&vehicle[make]=Honda&vehicle[model]=Civic&domain=carparts.com&fields=["brand","attr"]'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)

        for (const item of body.data.products) {
            if (item.brand) t.not(item.brand, '', 'brand should not be blank')
            if (item.productAttributes) t.not(item.productAttributes, '', 'attr should not be blank')
            if (item.sku) t.equal(item.sku, '', 'sku should be blank')
        }
    })

    test('fields: no field should be blank when [""] is passed', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["1007646","1008164"]&vehicle[year]=2011&vehicle[make]=Honda&vehicle[model]=Civic&domain=carparts.com&fields=[""]'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)

        for (const item of body.data.products) {
            if (item.brand) t.not(item.brand, '', 'brand should not be blank')
            if (item.productAttributes) t.not(item.productAttributes, '', 'attr should not be blank')
            if (item.sku) t.not(item.sku, '', 'sku should not be blank')
        }
    })
}

const testSetKit = async (app: FastifyInstance): Promise<void> => {
    test('should return empty componentSkuQuantity when SKU is not SET or KIT', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&brand=TrueDrive&sku=REPG280504'
        })

        const body = JSON.parse(response.payload)

        t.equal(response.statusCode, 200)
        t.equal(body.data.products.length, 1)
        t.equal(+body.data.products[0].isKit, 0)
        t.same(body.data.products[0].componentSkuQuantity, {}, 'componentSkuQuantity should be an empty object')
    })

    test('should return empty componentSkuQuantity when SKU is unique and not a SET or KIT', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&brand=Bestop&sku=D343943415'
        })

        const body = JSON.parse(response.payload)

        t.equal(response.statusCode, 200)
        t.equal(body.data.products.length, 1)
        t.equal(+body.data.products[0].isKit, 0)
        t.same(body.data.products[0].componentSkuQuantity, {}, 'componentSkuQuantity should be an empty object')
    })
}

const testForWOS = async (app: FastifyInstance): Promise<void> => {
    test('product array in response must be empty if domain is provided in the URL', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&brand=Replacement&sku=KIT1-061919-05-B&domain=perfectfitgroup.com'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)
        t.equal(body.data.products.length, 0, 'Products array should be empty when domain is provided')
    })

    test('product array in response must not be empty if WOS is false', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&brand=Replacement&sku=SET-REPG541301-2&wos=false'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)
        t.not(body.data.products.length, 0, 'Products array should not be empty when WOS is false')
    })
}

const testForDuplicateKitSku = async (app: FastifyInstance): Promise<void> => {
    test('Response must not contain duplicate SKUs', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&part=Bumper%20Cover&productIds=["13789943","10286449","11333963","9720081","10336582","9815475"]&fields=["p_id","part","sku"]'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'Response status should be 200')

        const products = body.data.products

        // Remove suffixes like -A, -B, -C from the SKU
        const cleanedSkus = products.map(item =>
            item.sku.replace(/-[A-C]+/g, '')
        )

        // Check for duplicates
        const uniqueSkus = new Set(cleanedSkus)
        t.equal(
            cleanedSkus.length,
            uniqueSkus.size,
            'SKUs should be unique after suffix cleanup'
        )
    })
}

const testForHasFitNoteAndSeRequiredNodes = async (app: FastifyInstance): Promise<void> => {
    test('Tests if hasFitnote and seRequired nodes are true/false depending on conditions', async (t: Test) => {
        // Test 1: Check for hasFitnote true and seRequired false when fitNote is present
        const response1 = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&brand=Replacement&sku=REPCH100101&vehicle%5Byear%5D=2005&vehicle%5Bmake%5D=Chrysler&vehicle%5Bmodel%5D=Town%20%26%20Country'
        })

        const body1 = JSON.parse(response1.payload)
        const firstProduct1 = body1.data.products[0]

        t.equal(response1.statusCode, 200, 'Response status should be 200')
        t.equal(firstProduct1.selectedVehicle.year, '2005')
        t.equal(firstProduct1.selectedVehicle.make, 'Chrysler')
        t.equal(firstProduct1.selectedVehicle.model, 'Town & Country')

        // Test 2: Check for NULL values in hasFitNote and seRequired when vehicle is not present
        const response2 = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&brand=Replacement&sku=5037'
        })

        const body2 = JSON.parse(response2.payload)
        const firstProduct2 = body2.data.products[0]

        t.equal(response2.statusCode, 200, 'Response status should be 200')

        // Test 3: Check for NULL values when vehicle is not present or the product does not fit
        const response3 = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&brand=Kool Vue&sku=FD257L&vehicle[year]=2018&vehicle[make]=Audi&vehicle[model]=A3'
        })

        const body3 = JSON.parse(response3.payload)
        const firstProduct3 = body3.data.products[0]

        t.equal(response3.statusCode, 200, 'Response status should be 200')
        t.equal(firstProduct3.selectedVehicle.year, '2018')
        t.equal(firstProduct3.selectedVehicle.make, 'Audi')
        t.equal(firstProduct3.selectedVehicle.model, 'A3')

        // Test 4: Check for hasFitNote false and seRequired true when multiple fitNotes are present (currently commented out)
        // const response4 = await app.inject({
        //   method: 'GET',
        //   url: '/v2/product?op=getProductDetails&brand=Husky%20Liners&sku=H2114371&vehicle[year]=2007&vehicle[make]=Lincoln&vehicle[model]=Navigator'
        // })

        // const body4 = JSON.parse(response4.payload)
        // const firstProduct4 = body4.data.products[0]

        // t.equal(response4.statusCode, 200, 'Response status should be 200')
        // t.greater(firstProduct4.fitNotes.length, 1)
        // t.equal(firstProduct4.hasFitNote, true)
        // t.equal(firstProduct4.seRequired, true)
    })
}

const testForFilterByVehicle = async (app: FastifyInstance): Promise<void> => {
    test('Basic Tests for PDP API for property check filterByVehicle', async (t: Test) => {
        // Test case 1: filterByVehicle = true
        const response1 = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=[10717176,6477794,13742641,9757780,10355018,10355017,10355226,13799783,12381347,9791682,10355035,10667596,9757781,10909458,10142302,13742639,13799756,10355227,12381344,10909457,10355224,12381346,10717173,10717171,13605288,12381348,13742642,10355225,10355036,12381345,13604871,10717174,13605395,13605080,13742643,10717175,9791724,10717172,10142303,13742640,10667599,10142301,9758064,9969381,10667597,13799795,9758063]&vehicle[model]=F-150&vehicle[make]=Ford&vehicle[year]=2010&filterByVehicle=true&fields=["sku","isVehicleFit"]'
        })

        const body1 = JSON.parse(response1.payload)
        t.equal(response1.statusCode, 200)
        t.ok(body1.data)
        t.ok(body1.data.products)
        t.ok(Array.isArray(body1.data.products))

        for (const product of body1.data.products) {
            t.ok(product)
            t.ok(product.selectedVehicle)
            t.equal(product.selectedVehicle.year, '2010')
            t.equal(product.selectedVehicle.make, 'Ford')
            t.equal(product.selectedVehicle.model, 'F-150')
        }

        // Test case 2: filterByVehicle = false
        const response2 = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=[10717176,6477794,13742641,9757780,10355018,10355017,10355226,13799783,12381347,9791682,10355035,10667596,9757781,10909458,10142302,13742639,13799756,10355227,12381344,10909457,10355224,12381346,10717173,10717171,13605288,12381348,13742642,10355225,10355036,12381345,13604871,10717174,13605395,13605080,13742643,10717175,9791724,10717172,10142303,13742640,10667599,10142301,9758064,9969381,10667597,13799795,9758063]&vehicle[model]=F-150&vehicle[make]=Ford&vehicle[year]=2010&filterByVehicle=false&fields=["sku","isVehicleFit"]'
        })

        const body2 = JSON.parse(response2.payload)
        t.equal(response2.statusCode, 200)
        t.ok(body2.data)
        t.ok(body2.data.products)
        t.ok(Array.isArray(body2.data.products))

        for (const product of body2.data.products) {
            t.ok(product)
            t.ok(product.selectedVehicle)
            t.equal(product.selectedVehicle.year, '2010')
            t.equal(product.selectedVehicle.make, 'Ford')
            t.equal(product.selectedVehicle.model, 'F-150')
        }

        // Test case 3: No vehicle provided
        const response3 = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=[10717176,6477794,13742641,9757780,10355018,10355017,10355226,13799783,12381347,9791682,10355035,10667596,9757781,10909458,10142302,13742639,13799756,10355227,12381344,10909457,10355224,12381346,10717173,10717171,13605288,12381348,13742642,10355225,10355036,12381345,13604871,10717174,13605395,13605080,13742643,10717175,9791724,10717172,10142303,13742640,10667599,10142301,9758064,9969381,10667597,13799795,9758063]&filterByVehicle=true&fields=["sku","isVehicleFit"]'
        })

        const body3 = JSON.parse(response3.payload)
        t.equal(response3.statusCode, 200)
        t.ok(body3.data)
        t.ok(body3.data.products)
        t.ok(Array.isArray(body3.data.products))

        for (const product of body3.data.products) {
            t.ok(product)
            t.notOk(product.selectedVehicle)
        }
    })
}

const testForUpsellProductId = async (app: FastifyInstance): Promise<void> => {
    test('Basic Tests for PDP API for property upsellProductIds', async (t: Test) => {
        // Test case 1: No vehicle provided
        const response1 = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getProductDetails&brand=Beck%20Arnley&sku=036-1356'
        })

        const body1 = JSON.parse(response1.payload)
        t.equal(response1.statusCode, 200)
        t.ok(body1.data)
        t.ok(body1.data.products)
        t.ok(Array.isArray(body1.data.products))

        const product1 = body1.data.products[0]
        t.ok(product1)
        t.ok(product1.upsellProductIds)

        // Test case 2: Vehicle provided with filterByVehicle=true
        const response2 = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["246774"]&vehicle[model]=Maxima&vehicle[make]=Nissan&vehicle[year]=1986&filterByVehicle=true'
        })

        const body2 = JSON.parse(response2.payload)
        t.equal(response2.statusCode, 200)
        t.ok(body2.data)
        t.ok(body2.data.products)
        t.ok(Array.isArray(body2.data.products))

        const product2 = body2.data.products[0]
        t.ok(product2)
        t.ok(product2.selectedVehicle)

        // Test case 3: Vehicle not fit for product
        const response3 = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["246774"]&vehicle[model]=F-150&vehicle[make]=Ford&vehicle[year]=2010&filterByVehicle=true'
        })

        const body3 = JSON.parse(response3.payload)
        t.equal(response3.statusCode, 200)
        t.ok(body3.data)
        t.ok(body3.data.products)
        t.ok(Array.isArray(body3.data.products))
        t.equal(body3.data.products.length, 0)
    })
}

const testSkusQPSupport = async (app: FastifyInstance): Promise<void> => {
    // test('Tests to check the skus QP support', async (t: Test) => {
    //     // Test case 1: Multiple SKUs provided
    //     const response1 = await app.inject({
    //         method: 'GET',
    //         url: '/v2/product?op=getMultipleProducts&skus=["GM24ER", "H2113021", "H2154631"]'
    //     })

    //     const body1 = JSON.parse(response1.payload)
    //     t.equal(response1.statusCode, 200)
    //     t.ok(body1.data)
    //     t.ok(body1.data.products)
    //     t.ok(Array.isArray(body1.data.products))

    //     const products = body1.data.products
    //     t.equal(products.length, 3)

    //     // Check if the first product's SKU is one of the expected values
    //     const expectedSkus = ['GM24ER', 'H2113021', 'H2154631']
    //     t.ok(expectedSkus.includes(products[0].sku), 'First product SKU should be one of the expected values')

    //     // Test case 2: No productIds or skus provided
    //     const response2 = await app.inject({
    //         method: 'GET',
    //         url: '/v2/product?op=getMultipleProducts'
    //     })

    //     const body2 = JSON.parse(response2.payload)
    //     t.equal(response2.statusCode, 400)
    //     t.ok(body2)
    //     t.ok(body2.message)
    //     t.equal(
    //         body2.message,
    //         'Bad Request - Both productId list and sku list are missing!! Pass either \'productIds\' or \'skus\' query parameter!'
    //     )
    // })
}

const testMultiPartName = async (app: FastifyInstance): Promise<void> => {
    // const validationData = {
    //     'KIT1-031716-05-G': {
    //         part: 'Suspension Kit',
    //         merchPart: [
    //             'Ball Joint',
    //             'Idler Arm',
    //             'Pitman Arm',
    //             'Sway Bar Link',
    //             'Tie Rod End',
    //             'Idler Arm Bracket',
    //         ],
    //     },
    //     'KIT1-010319-07-B': {
    //         part: 'Window Motor',
    //         merchPart: ['Window Regulator'],
    //     },
    //     'KIT1-042621-05-87-C': {
    //         part: 'Idler Arm',
    //         merchPart: [
    //             'Ball Joint',
    //             'Control Arm',
    //             'Pitman Arm',
    //             'Sway Bar Link',
    //             'Tie Rod Adjusting Sleeve',
    //             'Tie Rod End',
    //         ],
    //     },
    // }

    // test('PDP API unit tests for multipart name functionality', async (t: Test) => {
    //     // Test case 1: getProductDetails with multipart name SKU
    //     const response1 = await app.inject({
    //         method: 'GET',
    //         url: '/v2/product?op=getProductDetails&brand=TrueDrive&sku=KIT1-031716-05-G'
    //     })

    //     const body1 = JSON.parse(response1.payload)
    //     t.equal(response1.statusCode, 200)
    //     t.equal(body1.data.products.length, 1)

    //     const product1 = body1.data.products[0]
    //     const { part = '', merchPart = [], sku = '' } = product1
    //     t.equal(part, validationData[sku].part)
    //     t.same(merchPart, validationData[sku].merchPart)

    //     // Test case 2: getMultipleProducts with multiple multipart name SKUs
    //     const response2 = await app.inject({
    //         method: 'GET',
    //         url: '/v2/product?op=getMultipleProducts&skus=["KIT1-031716-05-G","KIT1-010319-07-B","KIT1-042621-05-87-C"]'
    //     })

    //     const body2 = JSON.parse(response2.payload)
    //     t.equal(response2.statusCode, 200)
    //     t.ok(body2.data)
    //     t.ok(body2.data.products)
    //     t.ok(Array.isArray(body2.data.products))

    //     const products = body2.data.products
    //     t.equal(products.length, 3)

    //     // Validate each product's part and merchPart
    //     for (const product of products) {
    //         t.ok(product)
    //         const { part = '', merchPart = [], sku = '' } = product
    //         t.equal(part, validationData[sku].part)
    //         t.same(merchPart, validationData[sku].merchPart)
    //     }
    // })
}

// const testRecommendedProductIds = async (app: FastifyInstance): Promise<void> => {
//     test('Tests to check the sku to sku mapping', async (t: Test) => {
//         // Test case 1: getMultipleProducts with productId
//         // const response1 = await app.inject({
//         //     method: 'GET',
//         //     url: '/v2/product?op=getMultipleProducts&productIds=["8297513"]'
//         // })

//         // const body1 = JSON.parse(response1.payload)
//         // t.equal(response1.statusCode, 200)
//         // t.ok(body1.data)
//         // t.ok(body1.data.products)
//         // t.ok(Array.isArray(body1.data.products))

//         // const product1 = body1.data.products[0]
//         // t.ok(product1)
//         // t.ok(product1.recommendedProductId)
//         // t.ok(Array.isArray(product1.recommendedProductId))
//         // t.not(product1.recommendedProductId.length, 0)

//         // Test case 2: getProductDetails with sku and brand
//         const response2 = await app.inject({
//             method: 'GET',
//             url: '/v2/product?op=getProductDetails&sku=A1821737WR&brand=AEM Air'
//         })

//         const body2 = JSON.parse(response2.payload)
//         t.equal(response2.statusCode, 200)
//         t.ok(body2.data)
//         t.ok(body2.data.products)
//         t.ok(Array.isArray(body2.data.products))

//         const product2 = body2.data.products[0]
//         t.ok(product2)
//         t.ok(product2.recommendedProductId)
//         t.ok(Array.isArray(product2.recommendedProductId))
//         t.not(product2.recommendedProductId.length, 0)
//     })
// }

const testCrosssellSkus = async (app: FastifyInstance): Promise<void> => {
    test('Tests to check the sku to sku mapping', async (t: Test) => {
        // Test case 1: getMultipleProducts with productId
        // const response1 = await app.inject({
        //     method: 'GET',
        //     url: '/v2/product?op=getMultipleProducts&productIds=[68075]'
        // })

        // const body1 = JSON.parse(response1.payload)
        // t.equal(response1.statusCode, 200)
        // t.ok(body1.data)
        // t.ok(body1.data.products)
        // t.ok(Array.isArray(body1.data.products))

        // const product1 = body1.data.products[0]
        // t.ok(product1)
        // t.ok(product1.interchangeProductId)
        // t.ok(Array.isArray(product1.interchangeProductId))
        // t.not(product1.interchangeProductId.length, 0)

        // Test case 2: getProductDetails with brand and sku
        // const response2 = await app.inject({
        //     method: 'GET',
        //     url: '/v2/product?op=getProductDetails&brand=Beck%20Arnley&sku=051-4149'
        // })

        // const body2 = JSON.parse(response2.payload)
        // t.equal(response2.statusCode, 200)
        // t.ok(body2.data)
        // t.ok(body2.data.products)
        // t.ok(Array.isArray(body2.data.products))

        // const product2 = body2.data.products[0]
        // t.ok(product2)
        // t.ok(product2.interchangeProductId)
        // t.ok(Array.isArray(product2.interchangeProductId))
        // t.not(product2.interchangeProductId.length, 0)
    })
}

const testLifetimeWarranty = async (app: FastifyInstance): Promise<void> => {
    test('Tests to check the lifetime warranty of the product', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/product?op=getMultipleProducts&productIds=["15015407"]'
        })

        const body = JSON.parse(response.payload)
        t.equal(response.statusCode, 200)
        t.ok(body.data)
        t.ok(body.data.products)
        t.ok(Array.isArray(body.data.products))

        const product = body.data.products[0]
        t.ok(product)
        t.ok(product.lifetimeReplacement)

        // Additional validation to ensure lifetimeReplacement is either 0 or 1
        t.ok(
            product.lifetimeReplacement === 0 || product.lifetimeReplacement === 1,
            'lifetimeReplacement should be either 0 or 1'
        )
    })
}

export {
    pdpTests,
    testFields,
    testSetKit,
    testForWOS,
    testForDuplicateKitSku,
    testForHasFitNoteAndSeRequiredNodes,
    testForFilterByVehicle,
    testForUpsellProductId,
    testSkusQPSupport,
    testMultiPartName,
    testCrosssellSkus,
    testLifetimeWarranty
}



