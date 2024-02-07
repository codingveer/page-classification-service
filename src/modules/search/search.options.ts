
import searchController from './search.controller'
// import { searchSchema } from './search.schema'
// import searchMiddlewares from './middleware'

// enum 

const searchOptions = {
    // schema: searchSchema,
    // preHandler: searchMiddlewares,
    handler: searchController
}

export {
    searchOptions
}