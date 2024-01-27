import buildApp from '../app'
import itemRelatedTests from '../modules/items/__tests__/items.test'

(async () => {
    const app = await buildApp()
    await Promise.all([
        itemRelatedTests(app)
    ])
})()
