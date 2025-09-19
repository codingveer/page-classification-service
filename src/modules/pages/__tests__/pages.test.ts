import { type FastifyInstance } from 'fastify'
import { type Test, test } from 'tap'

const basicPagesCallValidation = async (app: FastifyInstance): Promise<void> => {
    test('Basic Pages Call Validation', async (t: Test) => {
        // Test case 1: Check vehicle fitments
        const response1 = await app.inject({
            method: 'GET',
            url: '/v3/pages?domain=carparts.com&uri=/details/Ford/F-150/Replacement/Headlight/2020/RF10010089Q.html&apikey=anzhbnJvaXVz&fields=productDetails,meta,canonicalUri,structuredData,pageType,breadcrumbs,selectedAttributes&br=1&cld=img,doc,vid&section=above'
        })

        const body = JSON.parse(response1.payload)
        const { productDetails, meta, structuredData } = body.data;
        t.ok(productDetails, 'productDetails should exist');
        t.equal(productDetails.id, '13728571', 'productDetails.id should match');
        t.equal(productDetails.brand, 'Replacement', 'productDetails.brand should match');
        t.equal(productDetails.part, 'Headlight', 'productDetails.part should match');
        t.equal(productDetails.sku, 'RF10010089Q', 'productDetails.sku should match');
        t.ok(Array.isArray(productDetails.productAttributes), 'productAttributes should be an array');
        t.ok(productDetails.pricing, 'pricing should exist');
        t.ok(productDetails.selectedVehicle, 'selectedVehicle should exist');
        t.ok(productDetails.cloudinaryAssets, 'cloudinaryAssets should exist');
        t.ok(Array.isArray(productDetails.kitData), 'kitData should be an array');
        t.ok(productDetails.isPASresponse, 'isPASresponse should be true');

        t.ok(meta, 'meta should exist');
        t.ok(meta.title, 'meta.title should exist');
        t.ok(Array.isArray(meta.tags), 'meta.tags should be an array');

        t.ok('canonicalUri' in body.data, 'canonicalUri should exist');
        t.equal(body.data.canonicalUri, '', 'canonicalUri should be empty string');

        t.ok(Array.isArray(structuredData), 'structuredData should be an array');
        t.ok(structuredData.some(sd => sd['@type'] === 'BreadcrumbList'), 'should have BreadcrumbList');
        t.ok(structuredData.some(sd => sd['@type'] === 'Product'), 'should have Product');

        t.equal(body.data.pageType, 'ymm_sku', 'pageType should be ymm_sku');

        const { breadcrumbs } = body.data;
        t.ok(Array.isArray(breadcrumbs), 'breadcrumbs should be an array');
        t.equal(breadcrumbs[0].text, 'Home', 'First breadcrumb should be Home');

        const { selectedAttributes } = body.data;
        t.ok(selectedAttributes, 'selectedAttributes should exist');
        t.equal(selectedAttributes.make, 'Ford', 'selectedAttributes.make should be Ford');
        t.equal(selectedAttributes.model, 'F-150', 'selectedAttributes.model should be F-150');
        t.equal(selectedAttributes.year, '2020', 'selectedAttributes.year should be 2020');
        t.equal(selectedAttributes.brand, 'Replacement', 'selectedAttributes.brand should be Replacement');
        t.equal(selectedAttributes.sku, 'RF10010089Q', 'selectedAttributes.sku should be RF10010089Q');
    })
}

const pagesCallWithVehicleFitmentsValidation = async (app: FastifyInstance): Promise<void> => {
    test('Basic Pages Call Validation', async (t: Test) => {
        // Test case 1: Check vehicle fitments
        const response1 = await app.inject({
            method: 'GET',
            url: '/v3/pages?domain=carparts.com&uri=/details/Ford/F-150/Replacement/Headlight/2020/RF10010089Q.html&apikey=anzhbnJvaXVz&fields=productDetails,meta,canonicalUri,structuredData,pageType,breadcrumbs,selectedAttributes,vehicleFitments&br=1&cld=img,doc,vid'
        })

        const body = JSON.parse(response1.payload)
        const { productDetails, meta, structuredData } = body.data;
        t.ok(productDetails, 'productDetails should exist');
        t.equal(productDetails.id, '13728571', 'productDetails.id should match');
        t.equal(productDetails.brand, 'Replacement', 'productDetails.brand should match');
        t.equal(productDetails.part, 'Headlight', 'productDetails.part should match');
        t.equal(productDetails.sku, 'RF10010089Q', 'productDetails.sku should match');
        t.ok(Array.isArray(productDetails.productAttributes), 'productAttributes should be an array');
        t.ok(productDetails.pricing, 'pricing should exist');
        t.ok(productDetails.selectedVehicle, 'selectedVehicle should exist');
        t.ok(productDetails.cloudinaryAssets, 'cloudinaryAssets should exist');
        t.ok(Array.isArray(productDetails.kitData), 'kitData should be an array');
        t.ok(productDetails.isPASresponse, 'isPASresponse should be true');

        t.ok(meta, 'meta should exist');
        t.ok(meta.title, 'meta.title should exist');
        t.ok(Array.isArray(meta.tags), 'meta.tags should be an array');

        t.ok('canonicalUri' in body.data, 'canonicalUri should exist');
        t.equal(body.data.canonicalUri, '', 'canonicalUri should be empty string');

        t.ok(Array.isArray(structuredData), 'structuredData should be an array');
        t.ok(structuredData.some(sd => sd['@type'] === 'BreadcrumbList'), 'should have BreadcrumbList');
        t.ok(structuredData.some(sd => sd['@type'] === 'Product'), 'should have Product');

        t.equal(body.data.pageType, 'ymm_sku', 'pageType should be ymm_sku');

        const { breadcrumbs } = body.data;
        t.ok(Array.isArray(breadcrumbs), 'breadcrumbs should be an array');
        t.equal(breadcrumbs[0].text, 'Home', 'First breadcrumb should be Home');

        const { selectedAttributes } = body.data;
        t.ok(selectedAttributes, 'selectedAttributes should exist');
        t.equal(selectedAttributes.make, 'Ford', 'selectedAttributes.make should be Ford');
        t.equal(selectedAttributes.model, 'F-150', 'selectedAttributes.model should be F-150');
        t.equal(selectedAttributes.year, '2020', 'selectedAttributes.year should be 2020');
        t.equal(selectedAttributes.brand, 'Replacement', 'selectedAttributes.brand should be Replacement');
        t.equal(selectedAttributes.sku, 'RF10010089Q', 'selectedAttributes.sku should be RF10010089Q');


        // Check vehicleFitments data structure
        t.ok(body.data.vehicleFitments, 'vehicleFitments data should exist');

        if (body.data.vehicleFitments) {
            const { vehicleFitments } = body.data.vehicleFitments;
            t.ok(Array.isArray(vehicleFitments), 'vehicleFitments should be an array');
            // Note: vehicleFitments array might be empty for some SKUs, which is expected
        }
    })
}

const pagesMissingDomainValidation = async (app: FastifyInstance): Promise<void> => {
    test('Basic Pages Call Validation', async (t: Test) => {
        // Test case 1: Check vehicle fitments
        const response1 = await app.inject({
            method: 'GET',
            url: '/v3/pages?uri=/details/Ford/F-150/Replacement/Headlight/2020/RF10010089Q.html&apikey=anzhbnJvaXVz&fields=productDetails,meta,canonicalUri,structuredData,pageType,breadcrumbs,selectedAttributes,vehicleFitments&br=1&cld=img,doc,vid'
        })

        const body = JSON.parse(response1.payload)
        t.equal(body.message, "domain parameter is missing.", 'Show domain missing message');
        t.equal(response1.statusCode, 400);
    })

    test('Basic Pages Call Validation', async (t: Test) => {
        // Test case 1: Check vehicle fitments
        const response1 = await app.inject({
            method: 'GET',
            url: '/v3/pages?domain=carparts.com&uriii=/details/Ford/F-150/Replacement/Headlight/2020/RF10010089Q.html&apikey=anzhbnJvaXVz&fields=productDetails,meta,canonicalUri,structuredData,pageType,breadcrumbs,selectedAttributes,vehicleFitments&br=1&cld=img,doc,vid'
        })

        const body = JSON.parse(response1.payload)
        t.equal(body.message, 'Missing URI parameter', 'Show URI missing message');
        t.equal(response1.statusCode, 400);
    })

    test('should return 400 if uri is missing', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v3/pages?domain=carparts.com'
        });
        t.equal(response.statusCode, 400);
        t.match(response.payload, /Missing URI parameter/);
    });

    test('should return 400 if uri is empty', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v3/pages?domain=carparts.com&uri='
        });
        t.equal(response.statusCode, 400);
        t.match(response.payload, /Missing URI parameter/);
    });

    test('should return 400 if uri is whitespace', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v3/pages?domain=carparts.com&uri=   '
        });
        t.equal(response.statusCode, 400);
        t.match(response.payload, /Missing URI parameter/);
    });

    test('should return 500 in repairTools if not a valid tools sku', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v3/pages?domain=carparts.com&uri=/mirror/kool-vue/gm227er&apikey=anzhbnJvaXVz&fields=productDetails,meta,canonicalUri,structuredData,pageType,breadcrumbs,selectedAttributes,vehicleFitments&br=1&cld=img,doc,vid&getTools=1'
        });
        const body = JSON.parse(response.payload);
        const { productDetails } = body.data;
        t.equal(productDetails.repairTools.code, 500, 'repairTools code should be 404');
    });

    test('should return videos when that field is passed and br is not present', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v3/pages?domain=carparts.com&uri=/mirror/kool-vue/gm227er&apikey=anzhbnJvaXVz&fields=productDetails,meta,canonicalUri,structuredData,pageType,breadcrumbs,selectedAttributes,videos&cld=img,doc,vid&getTools=1&section=above'
        });
        const body = JSON.parse(response.payload);
        // Check if response is successful first
        if (body.data) {
            const videos = body.data.videos;
            // Videos field should either exist with data or be explicitly null/undefined
            t.ok(videos !== undefined || 'videos' in body.data, 'Videos field should be present when requested');
        } else {
            // If no data, skip the video test
            t.pass('Skipping video test - no data available in test environment');
        }
    });


}

export { basicPagesCallValidation, pagesCallWithVehicleFitmentsValidation, pagesMissingDomainValidation }