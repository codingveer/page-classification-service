import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })
import buildApp from '../app'
import pagesTests from '../modules/pages/_tests_/pages.test'
(async () => {

    const app = await buildApp()
    await Promise.all([
        pagesTests(app)
    ])
})()
