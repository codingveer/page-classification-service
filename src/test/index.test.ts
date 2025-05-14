import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })
import buildApp from '../app'
import productTests from '../modules/products/__tests__/products.test'
import pageTypeTests from '../modules/pageType/__tests__/index.test'
(async () => {

    const app = await buildApp()
    await Promise.all([
        productTests(app),
        pageTypeTests(app)
    ])
})()
