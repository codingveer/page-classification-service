
import seoController from './seo.controller'
// import { seoSchema } from './seo.schema'
import seoMiddleware from './middleware/seo.middleware'

const seoOptions = {
    // schema: seoSchema,
    preHandler: [seoMiddleware],
    handler: seoController
}

export {
    seoOptions
}