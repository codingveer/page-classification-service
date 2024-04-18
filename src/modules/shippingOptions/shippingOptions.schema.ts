const getEstimatedDeliveryDatesSchema = {
    querystring: {
        type: "object",
        required: ["zip", "buffereta", "exp", "sku", "brand", "qty"],
        properties: {
            zip: { type: "string" },
            buffereta: { type: "number" },
            "methods[]": {
                type: "array",
                items: { type: "string" }
            },
            exp: { type: "string"},
            sku: { type: "string" },
            brand: { type: "string" },
            qty: { type: "number" }
        }
    },
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        sku: { type: 'string' },
                        brandText: { type: 'string' },
                        stock: { type: 'number' },
                        errors: {
                            type: 'array',
                            items: { type: 'string' }
                        },
                        shippingType: { type: 'string' },
                        shippingOptions: {
                            type: 'object',
                            properties: {
                                Ground: { type: 'string' }
                            }
                        }
                    },
                    required: ['sku', 'brandText', 'stock', 'errors', 'shippingType', 'shippingOptions']
                }
            },
            required: ['data']
        },
        400: {
            type: 'object',
            properties: {
                message: { type: 'string' },
                error: { type: "string" }
            }
        }
    }
}

const getEstimatedDeliveryDatesBatchSchema = {
    body: {
        type: "object",
        required: ["zip", "buffereta", "methods", "exp", "items"],
        properties: {
            zip: { type: "string" },
            buffereta: { type: "string" },
            methods: {
                type: "array",
                items: { type: "string" }
            },
            exp: { type: "string" },
            items: {
                type: "array",
                items: {
                    type: "object",
                    required: ["sku", "brand", "qty"],
                    properties: {
                        sku: { type: "string" },
                        brand: { type: "string" },
                        qty: { type: "number" }
                    }
                }
            }
        }
    },
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'array',
                    items: {
                        type: 'object',
                        required: ['sku', 'brandText', 'stock', 'errors', 'shippingType', 'shippingOptions'],
                        properties: {
                            sku: { type: 'string' },
                            brandText: { type: 'string' },
                            stock: { type: 'number' },
                            errors: {
                                type: 'array',
                                items: {
                                    type: 'object',
                                    additionalProperties: { type: 'string' }
                                }
                            },
                            shippingType: { type: 'string' },
                            shippingOptions: {
                                type: 'object',
                                properties: {
                                    Ground: { type: 'string' }
                                }
                            }
                        }
                    }
                }
            },
        },
        400: {
            type: 'object',
            properties: {
                message: { type: 'string' },
                error: { type: "string" }
            }
        }
    }
}

export { getEstimatedDeliveryDatesSchema, getEstimatedDeliveryDatesBatchSchema }
