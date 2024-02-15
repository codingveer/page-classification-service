import searchController from './search.controller'
import searchSchema  from './search.schema'
import searchMiddleware from './middleware'

const searchOptions = {
    schema: searchSchema,
    preHandler: searchMiddleware,
    handler: searchController
}

export {
    searchOptions
}