import { seoBrandsController, seoMakesController, seoPartsController } from './compositeSeo.controller'
import domainValidator from '../../utils/shared/middlewares/api/domain-validator'
import preHandlers from '../../utils/shared/configs/services/preHandlers'
import compositeSeoMiddleware from './middleware'

const seoBrandsOptions = {
    preHandler: [compositeSeoMiddleware, domainValidator],
    handler: seoBrandsController
}

const seoMakesOptions = {
    preHandler: [compositeSeoMiddleware, domainValidator],
    handler: seoMakesController
}

const seoPartsOptions = {
    preHandler: [preHandlers, domainValidator],
    handler: seoPartsController
}

export {
    seoBrandsOptions,
    seoMakesOptions,
    seoPartsOptions
}