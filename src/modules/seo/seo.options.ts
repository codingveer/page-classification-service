
import seoController from './seo.controller'
import { SeoSchema } from './seo.schema'
import seoValidator from './middleware/seo.middleware'

const seoOptions = {
    schema: SeoSchema,
    preHandler: seoValidator,
    handler: seoController
}

export {
    seoOptions
}