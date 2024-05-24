import { type FastifyInstance } from 'fastify'
import { type Test, test } from 'tap'

const pagesTests = async (app: FastifyInstance): Promise<void> => {
    test('requests the pagetype part  route and checks the status code & response present in request', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/mirror&Apikey=anzhbnJvaXVz'
        })
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');  
       
    })
    test('requests the pagetype brand and checks the status code & response present in request with ymm selection', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/replacement&vehicle[cylinders]=4&vehicle[liter]=1%2E5&vehicle[submodel]=A-Spec&vehicle[model]=Integra&vehicle[make]=Acura&vehicle[year]=2024'
        })
        
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');   
      
    })
    test('requests the pagetype make checks the status code & response present in request', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/honda'
        })
        
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');   
        t.equal(responseData.data.pageType,'make'); 
    })
    test('requests the pagetype makemodel checks the status code & response present in request', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/honda/civic'
        })
        
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');   
        t.equal(responseData.data.pageType,'make_model'); 
    })
    test('requests the pagetype brandpart checks the status code & response present in request', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/powerstop/brake-disc-and-pad-kit&blog=0&bot=0&section=above&stk=a&getTools=0&getKits=0&isHfr=1&Apikey=anzhbnJvaXVz'
        })
        
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');   
        t.equal(responseData.data.pageType,'brand_part'); 
    })
    test('requests the pagetype makepart checks the status code & response present in request', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/mirror/honda'
        })
        
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');   
        t.equal(responseData.data.pageType,'make_part'); 
    })
    test('requests the pagetype makemodelpart checks the status code & response present in request', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/mirror/honda/civic'
        })
        
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');   
        t.equal(responseData.data.pageType,'make_model_part'); 
    })
    test('requests the pagetype yearmakemodelpart checks the status code & response present in request', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/mirror/honda/civic/2010'
        })
        
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');   
        t.equal(responseData.data.pageType,'part_make_model_year'); 
    })
    test('requests the pagetype second level category route and checks the status code & response present in request', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/bumpers-and-components'
        })
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data'); 
        t.ok(responseData.data.categoryParts,'Response should contain categoryParts');  
        t.equal(responseData.data.pageType,'second_level_category'); 
    })
    test('requests the pagetype top level category route and checks the status code & response present in request', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/headlights-and-lighting'
        })
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');
        t.ok(responseData.data.categories,'Response should contain categories');   
        t.equal(responseData.data.pageType,'first_level_category'); 
    })
    test('requests to select specific fields in pages route and checks the status code & response present in request with ymm selection', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/details/univ/key_parts/mirror/key0849559.html&fields=productDetails,articles,vehicleFitments&vehicle[cylinders]=4&vehicle[liter]=1%2E5&vehicle[submodel]=A-Spec&vehicle[model]=Integra&vehicle[make]=Acura&vehicle[year]=2024&stk=a'
        })
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');   
        t.ok(responseData.data.productDetails,'Response should contain productDetails');   
        t.ok(responseData.data.articles,'Response should contain articles');  
        t.ok(responseData.data.vehicleFitments,'Response should contain vehicleFitments');  
    })
    test('requests to select specific fields in pagetype sku route and checks the status code & response present in request', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v1/pages?domain=carparts.com&uri=/a-c-compressor/gpd/gpd6512150'
        })
        const responseData = JSON.parse(response.payload)
        t.equal(response.statusCode, 200, 'returns a status code of 200')
        t.ok(responseData.data,'Response should contain data');   
        t.equal(responseData.data.pageType,'sku');  
    })
}

export default pagesTests
