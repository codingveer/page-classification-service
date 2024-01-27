import autoSuggestionController from './autoSuggest.controller'
import { autoSuggestionSchema } from './autoSuggest.schema'

const autoSuggestOptions = {
    schema: autoSuggestionSchema,
    preHandler: [],
    handler: autoSuggestionController
}

export {
    autoSuggestOptions
}