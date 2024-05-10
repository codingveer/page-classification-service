
export const errorSchema = {
    type: 'object',
    properties: {
        name: { type: 'string' },
        message: { type: 'string' },
    },
};
   
export const errorResponseSchema = {
    type: 'object',
    properties: {
        errors: {
            type: 'array',
            items: errorSchema,
        },
    },
};

export const responseDataSchema = {
    type: 'object',
    properties: {
        sku: { type: 'string' },
        brand: { type: 'string' },
        stock: { type: 'number' },
        status: { type: 'string' },
        errmsg: { type: 'string', nullable: true }, // Making errmsg optional
    },
};

export const bySkuBrandBatch = {
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'array',
                    items: responseDataSchema,
                },
            },
        },
        400: errorResponseSchema
    }
}

export const responseSkuBrandSchema = {
    type: 'object',
    properties: {
        sku: { type: 'string' },
        brand: { type: 'string' },
        stock: { type: 'number' },
        status: { type: 'string' },
    },
};

export const bySkuBrand = {
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'array',
                    items: responseSkuBrandSchema,
                },
            },
        },
        400: errorResponseSchema
    }
}

const item = {
    type: 'object',
    properties: {
        productId: { type: 'number' },
        stock: { type: 'number' },
        status: { type: 'string' },
        shippingType: { type: 'string' },
    },
};
export const byIdBatch = {
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'array',
                    items: item,
                },
            }
        },
        400: errorResponseSchema
    }
}

   
export const byId = {
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'array',
                    items: item,
                },
            },
        },
        400: errorResponseSchema
    },
};

