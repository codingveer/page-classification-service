import buildApp from '../app'
import itemRelatedTests from './api/items.test'

(async () => {
    const app = await buildApp();

    await Promise.all([
        itemRelatedTests(app)
    ])

    await app.close();
})()
