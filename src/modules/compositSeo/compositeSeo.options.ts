import { seoBrandsController, seoMakesController, seoPartsController } from './compositeSeo.controller'
import domainValidator from '../../utils/shared/middlewares/api/domain-validator'

const seoBrandsOptions = {
    preHandler: domainValidator,
    handler: seoBrandsController
}

const seoMakesOptions = {
    preHandler: domainValidator,
    handler: seoMakesController
}

const seoPartsOptions = {
    preHandler: domainValidator,
    handler: seoPartsController
}

export {
    seoBrandsOptions,
    seoMakesOptions,
    seoPartsOptions
}