import searchController from './compositeSearch.controller'
import compositeSearchSchema from './compositeSearch.schema'
import domainValidator from './middleware/domainValidator'

const searchOptions = {
    schema: compositeSearchSchema,
    preHandler: [domainValidator],
    handler: searchController
}

export {
    searchOptions
}