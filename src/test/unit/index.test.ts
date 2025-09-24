import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'

// Import all tests to register them properly
import './database/getModelCollection.test'
import './shared/apiErrors.test'
import './shared/BaseController.test'
import './shared/core/helpers.test'
import './middleware/domain-validator.test'
import './database/schema/pageType.model.test'
import './database/schema/product.schema.test'
// Removed: fitment schema test (module deleted)
import './database/schema/liveCollection.schema.test'
import './database/schema/index.test'

// Define test suite structure for better reporting
test('Database Utilities Suite', (t) => {
    t.pass('Database utilities tests loaded')
    t.end()
})

test('Shared Utilities Suite', (t) => {
    t.pass('Shared utilities tests loaded')
    t.end()
})

test('Middleware Suite', (t) => {
    t.pass('Middleware tests loaded')
    t.end()
})

test('Database Schemas Suite', (t) => {
    t.pass('Database schema tests loaded')
    t.end()
})