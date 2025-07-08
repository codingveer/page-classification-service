import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })
import buildApp from '../app'
import {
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
} from '../modules/products/__tests__/products.test'

import {
    fitmentTestFields,
    testSize,
    testOffset
} from '../modules/fitment/__tests__/fitment.test'
import pageTypeTests from '../modules/pageType/__tests__/index.test'
import mongoose from 'mongoose'
import tap from 'tap';

let app: any;
(async () => {
    app = await buildApp();
    await Promise.all([
        pdpTests(app),
        testFields(app),
        testSetKit(app),
        testForWOS(app),
        testForDuplicateKitSku(app),
        testForHasFitNoteAndSeRequiredNodes(app),
        testForFilterByVehicle(app),
        testForUpsellProductId(app),
        testSkusQPSupport(app),
        testMultiPartName(app),
        testCrosssellSkus(app),
        testLifetimeWarranty(app),
        fitmentTestFields(app),
        testSize(app),
        testOffset(app),
        pageTypeTests(app)
    ])
})()

tap.teardown(async () => {
    await app?.close();
    (global as any).__manualDisconnect = true;
    await mongoose.disconnect();
    (global as any).__manualDisconnect = false;
});
