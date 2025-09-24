export const productSchema = {
    type: 'object',
    additionalProperties: true
};

export const productsSchema = {
    description: 'Get product details',
    tags: ['Products'],
    querystring: {
        type: 'object',
        properties: {
            sku: { type: 'string' },
            op: { type: 'string' }
        }
    },
    response: {
        200: {
            type: 'object',
            description: 'Product details response'
        }
    }
};