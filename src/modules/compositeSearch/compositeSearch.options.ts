import searchController from './compositeSearch.controller'
import compositeSearchSchema from './compositeSearch.schema'
import searchValidator from './middleware/searchValidator'

const searchOptions = {
    schema: compositeSearchSchema,
    preHandler: [searchValidator],
    handler: searchController
}

export {
    searchOptions
}