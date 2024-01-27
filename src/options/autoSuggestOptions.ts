import autoSuggestionController from '../controller/autoSuggest.controller'
import sequence from '../middleware'
import { autoSuggestionSchema } from '../schema/autoSuggestSchema'

const autoSuggestOptions = {
    schema: autoSuggestionSchema,
    preHandler: sequence.autoSuggest,
    handler: autoSuggestionController
}

export {
    autoSuggestOptions
}