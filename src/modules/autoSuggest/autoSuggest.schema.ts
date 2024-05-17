const suggestionItem = {
    type: 'object',
    properties: {
        url: { type: 'string' },
    }
}

const autoSuggestionSchema = {
    querystring: {
        type: 'object',
        properties: {
            q: { type: 'string' },
        }
    },
    response: {
        200: {
            type: 'object',
            properties: {
                suggestion: {
                    type: 'array',
                    items: suggestionItem
                }
            }
        }
    }
}

export {
    suggestionItem,
    autoSuggestionSchema
}

