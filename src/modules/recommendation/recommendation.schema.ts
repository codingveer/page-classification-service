const recommendationSchema = {
    querystring: {
        type: 'object',
        properties: {
            userId: { type: 'string' },
            term: { type: 'string' },
            itemId: {
                anyOf: [
                    { type: 'string' },
                    { type: 'array', items: { type: 'string' }, minItems: 0 }
                ]
            },
            filters: {type: 'object'},
            vehicle: {type: 'object'},
            filterName: { type: 'string' },
            filterValue: { type: 'string' },
            itemCount: { type: 'number' }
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
                    isDirectFit: { type: 'boolean' },
                    isVendor: { type: 'boolean' },
                    mfrNumber: { type: 'string' },
                    part: { type: 'string' },
                    productId: { type: 'string' },
                    strategyId: { type: 'string' },
                    resultId: { type: 'string' },
                    sku: { type: 'string' },
                    skuStatus: { type: 'string' },
                    categoryLevelOne: { type: 'string' },
                    categoryLevelTwo: { type: 'string' },
                    categoryLevelThree: { type: 'string' },
                    team_id: { type: 'number' },
                }
            }
        },
        400: {
            type: 'object',
            properties: {
                statusCode: { type: 'number' },
                code: { type: 'string' },
                error: { type: 'string' },
                message: { type: 'string' },
            }
        }
    },
};

export { recommendationSchema };
