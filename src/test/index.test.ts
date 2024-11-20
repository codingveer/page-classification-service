import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })
import buildApp from '../app'
import itemRelatedTests from '../modules/items/__tests__/items.test'
import autosuggestAPITests from '../modules/autoSuggest/__tests__/autosuggest.test'
import recommendationTests from '../modules/recommendation/__tests__/index.test'
import searchTests from '../modules/search/__tests__/index.test'
import pagesTests from '../modules/pages/_tests_/pages.test'
(async () => {
  
    const app = await buildApp()
    await Promise.all([
        itemRelatedTests(app),
        autosuggestAPITests(app),
        recommendationTests(app),
        searchTests(app),
        pagesTests(app)
    ])
})()
