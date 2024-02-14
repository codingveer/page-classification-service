
import seoController from './seo.controller'
import { SeoSchema } from './seo.schema'
import seoMiddleware from './middleware/seo.middleware'

const seoOptions = {
    schema: SeoSchema,
    preHandler: [seoMiddleware],
    handler: seoController
}

export {
    seoOptions
}