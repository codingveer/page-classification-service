import autoSuggestionController from './autoSuggest.controller'
import { autoSuggestionSchema } from './autoSuggest.schema'
import autoSuggestMiddlewares from './middleware'

const autoSuggestOptions = {
    schema: autoSuggestionSchema,
    preHandler: autoSuggestMiddlewares,
    handler: autoSuggestionController
}

export {
    autoSuggestOptions
}