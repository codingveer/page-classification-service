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
                    title: { type: 'string' },
                    src: { type: 'string' },
                    pricing: {
                        type: 'object',
                        properties: {
                            regularPrice: { type: 'number' },
                            corePrice: { type: 'number' },
                            handling: { type: 'number' },
                            listPrice: { type: 'number' },
                            savePercent: { type: 'number' },
                            saveAmount: { type: 'number' },
                            shippingFactor: { type: 'number' },
                            shipping: { type: 'number' },
                            specialPrice: { type: 'number' },
                        }
                    },
                    brand: { type: 'string' },
                    isClearance: { type: 'number' },
                    isPlBrand: { type: 'boolean' },
                    isPla: { type: 'boolean' },
                    isUniversal: { type: 'boolean' },
                    isVendor: { type: 'boolean' },
                    mfrNumber: { type: 'string' },
                    part: { type: 'string' },
                    productId: { type: 'string' },
                    sku: { type: 'string' },
                    skuStatus: { type: 'string' },
                    team_id: { type: 'number' },
                    price: { type: 'number' },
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
