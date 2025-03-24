const suggestionItem = {
    type: 'object',
    properties: {
        url: { type: 'string' },
    }
}

const productItem = {
    type: 'object',
    properties: {
        id: { type: 'string' },
        sku: { type: 'string' },
        brand: { type: 'string' },
        productUri: { type: 'string' },
        part: { type: 'string' },
        price: { type: 'number' },
        isUniversal: { type: 'boolean' },
        topLevelCategory: { type: 'string' },
        category: { type: 'string' },
        subCategory: { type: 'string' },
        productImageUrl: { type: 'string', format: 'uri' },
        skuTitle: { type: 'string' },
        mfrNumber:{ anyOf: [
            {
                type: 'string'
            },
            {
                type: 'number'
            }
        ]
        }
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
                },
                products: {
                    anyOf: [
                        {
                            type: 'array',
                            items: productItem
                        },
                        {
                            type: 'array',
                            maxItems: 0
                        }
                    ]
                }
            },
            required: ['suggestion']
        }
    }
}

export {
    suggestionItem,
    autoSuggestionSchema
}

