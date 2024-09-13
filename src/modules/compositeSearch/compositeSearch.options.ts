import searchController from './compositeSearch.controller'
import compositeSearchSchema from './compositeSearch.schema'
import compositeSearchMiddleware from './middleware/searchMiddleware'
import searchValidator from './middleware/searchValidator'

const searchOptions = {
    schema: compositeSearchSchema,
    preHandler: [compositeSearchMiddleware, searchValidator],
    handler: searchController,
    compress: {
        inflateIfDeflated: true,
        threshold: 128,
    }
}

export {
    searchOptions
}