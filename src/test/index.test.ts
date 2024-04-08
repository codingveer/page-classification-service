import buildApp from '../app'
import itemRelatedTests from '../modules/items/__tests__/items.test'
import autosuggestAPITests from '../modules/autoSuggest/__tests__/autosuggest.test'
import recommendationTests from '../modules/recommendation/__tests__/index.test'

(async () => {
    const app = await buildApp()
    await Promise.all([
        recommendationTests(app),
        itemRelatedTests(app),
        autosuggestAPITests(app)
    ])
})()
