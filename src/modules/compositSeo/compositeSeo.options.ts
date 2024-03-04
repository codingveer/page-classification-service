import {seoBrandsController, seoMakesController, seoPartsController } from './compositeSeo.controller'

const seoBrandsOptions = {
    handler: seoBrandsController
}

const seoMakesOptions = {
    handler: seoMakesController
}

const seoPartsOptions = {
    handler: seoPartsController
}

export {
    seoBrandsOptions,
    seoMakesOptions,
    seoPartsOptions
}