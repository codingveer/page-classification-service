import reviews from "../../utils/shared/configs/services/articles/reviews";
import { productSchema } from "../products/products.schema";

const productDetailsSchema = {
    $id: 'productDetailsResponse',
    type: 'object',
    additionalProperties: false,
    properties: {
        data: {
            type: 'object',
            additionalProperties: false,
            properties: {
                productDetails: productSchema,
                meta: {
                    type: 'object',
                    properties: {
                        title: { type: ['string', 'null'] },
                        tags: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    properties: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            properties: {
                                                key: { type: ['string', 'null'] },
                                                value: { type: ['string', 'null'] }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
                canonicalUri: { type: ['string', 'null'] },
                structuredData: {
                    type: 'array',
                    items: true 
                },
                pageType: { type: ['string', 'null'] },
                breadcrumbs: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            text: { type: ['string', 'null'] },
                            value: { type: ['string', 'null'] }
                        }
                    }
                },
                selectedAttributes: {
                    type: 'object',
                    properties: {
                        make: { type: ['string', 'null'] },
                        model: { type: ['string', 'null'] },
                        year: { type: ['string', 'number', 'null'] },
                        brand: { type: ['string', 'null'] },
                        sku: { type: ['string', 'number', 'null'] }
                    }
                },
                vehicleFitments: {
                    type: 'object',
                    properties: {
                        vehicleFitments: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    makemodel: { type: ['string', 'null'] },
                                    year: { type: ['string', 'number', 'null'] },
                                    make: { type: ['string', 'null'] },
                                    model: { type: ['string', 'null'] },
                                    submodel: { type: ['string', 'null'] },
                                    engine: { type: ['string', 'null'] },
                                    fitnote: { type: ['string', 'null'] }
                                }
                            }
                        },
                        totalVehicleFitments: { type: ['integer', 'number', 'null'] }
                    },
                    additionalProperties: true
                },
                relatedLinks: { type: ['null', 'object'] },
                reviews: { type: 'array', items: {} },
                videos: { type: 'array', items: {} },
            }
        },
        isCachedResponse: { type: 'boolean' },
        islocalChangesDeployed: { type: 'string',default: "v2" },
        cacheKey: { type: 'string' },
        errors: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    source: {
                        type: 'object',
                        properties: {
                            node: { type: ['string', 'null'] }
                        }
                    },
                    message: { type: ['string', 'null'] },
                    name: { type: ['string', 'null'] },
                    body: { type: 'object' }
                }
            }
        }
    }
};

const pagesSchema = {
    querystring: {
        type: 'object',
        properties: {
            q: { type: 'string' },
        }
    },
    response: {
        200: productDetailsSchema
    }
}

export {
    pagesSchema
}
