const recommendationSchema = {
    querystring: {
        type: 'object',
        required: ['strategy'],
        properties: {
            userId: { type: 'string' },
            term: { type: 'string' },
            itemId: { type: 'string' },
            strategy: { type: 'string' },
            filterName: { type: 'string' },
            filterValue: { type: 'string' },
        }
    },
    response: {
        200: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                    value: { type: 'string' },
                    url: { type: 'string' },
                    price: { type: 'number' },
                    image_url: { type: 'string' },
                }
            }
        }
    },
    400: {
        type: 'object',
        properties: {
            message: { type: 'string' },
            error: { type: 'string' }
        }
    }
};

export { recommendationSchema };
