import Product from '../compositeSearch/compositeSearch.schema'

const metaSchema = {
    type: 'object',
    properties: {
        title: { type: 'string' },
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
                                key: { type: 'string' },
                                value: { type: 'string' }
                            },
                        }
                    }
                },
            }
        }
    },
};

const PagesSchema = {
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        productDetails: { oneOf: [Product, { type: 'null' }, {}] },
                        vehicleFitments: {
                            type: 'object',
                            properties: {
                                vehicleFitments: {
                                    type: 'array',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            makemodel: { type: 'string' },
                                            year: { type: 'string' },
                                            make: { type: 'string' },
                                            model: { type: 'string' },
                                            submodel: { type: 'string' },
                                            engine: { type: 'string' },
                                            fitnote: { type: 'string' },
                                        },
                                        required: [],
                                    },

                                },
                                totalVehicleFitments: { type: 'number' },
                            }
                        },

                        brandWidgets: { oneOf: [{ type: 'null' }, {}] },
                        summary: {
                            type: 'object',
                            properties: {
                                data: { type: ['string', 'null'] }
                            },
                            additionalProperties: false
                        },
                        featuredModels: { type: 'array' },
                        heroshot: {
                            type: 'object',
                            properties: {
                                title: { type: 'string' },
                                description: { type: 'string' },
                                alt: { type: 'string' },
                                desktop: { type: 'string' },
                                mobile: { type: 'string' },
                                defaultDesktop: { type: 'string' },
                                defaultMobile: { type: 'string' },
                            },
                            required: [],
                        },
                        articles: {
                            type: 'object',
                            properties: {
                                data: { type: 'array' }, // Adjust the type as per your requirements
                                header: { type: 'string' },
                                image: { type: 'string' },
                                altText: { type: 'string' },
                            },
                            required: [],
                        },
                        breadcrumbs: {
                            oneOf: [
                                {
                                    type: 'array',
                                    items: {}
                                },
                                { type: 'null' },
                                {}
                            ]
                        },
                        header: { type: ['string', 'null'] },
                        headings: {
                            type: 'object',
                            properties: {
                                summary: { type: 'string' },
                                articles: { type: 'string' },
                                shopByModels: { type: 'string' },
                                topParts: { type: 'string' },
                                videos: { type: 'string' },
                                reviews: { type: 'string' },
                                page: { type: 'string' },
                                shopByMakes: { type: 'string' }
                            },
                            required: [],
                        },
                        meta: metaSchema,
                        topParts: { oneOf: [{ type: 'array' }, { type: 'null' }, {}] },
                        shopByModels: { type: 'array' },
                        shopByParts: { type: 'array' },
                        shopByBrands: { type: 'array' },
                        shopByMakes: { type: 'array' },
                        shopByYears: { type: 'array' },
                        products: { oneOf: [Product, { type: 'null' }, {}] },
                        dualPartDisplay: { type: 'boolean' },
                        isBrandStore: { type: 'boolean' },
                        isCachedResponse: { type: 'boolean' },
                        cacheKey: { type: 'string' },
                        // relatedParts:{type:'array'},
                        videos: { oneOf: [{ type: 'array' }, { type: 'null' }, {}] },
                        widgets: { oneOf: [{ type: 'array' }, { type: 'null' }, {}] },
                        categories: { type: 'array' },
                        categoryParts: { type: 'array' },
                        categoryPart: { type: 'array' },
                        categoryUserParameters: { type: 'object', additionalProperties: true },
                        breadcrumb: { oneOf: [{ type: 'array' }, { type: 'null' }, {}] },
                        structuredData: { oneOf: [{ type: 'array' }, { type: 'null' }, {}] },
                        reviews: { oneOf: [{ type: 'array' }, { type: 'null' }, {}] },
                        blogs: { oneOf: [{ type: 'array' }, { type: 'null' }, {}] },
                        questions: { oneOf: [{ type: 'array' }, { type: 'null' }, {}] },
                        // popularProducts:{type:'array'},
                        attributes: {
                            type: 'object',
                            properties: {
                                part: {
                                    type: 'object',
                                    properties: {
                                        part_id: { type: 'string' },
                                        part_name: { type: 'string' },
                                        part: { type: 'string' },
                                    },
                                    required: [],
                                },
                                brand: {
                                    type: 'object',
                                    properties: {
                                        brand_id: { type: 'string' },
                                        brand_name: { type: 'string' },
                                        brand: { type: 'string' },
                                    },
                                    required: [],
                                },
                                make: {
                                    type: 'object',
                                    properties: {
                                        make_id: { type: 'string' },
                                        make_name: { type: 'string' },
                                        make: { type: 'string' },
                                    },
                                    required: [],
                                },
                                model: {
                                    type: 'object',
                                    properties: {
                                        model_id: { type: 'string' },
                                        model_name: { type: 'string' },
                                        model: { type: 'string' },
                                    },
                                    required: [],
                                },
                                submodel: {
                                    type: 'object',
                                    properties: {
                                        submodel_id: { type: 'string' },
                                        submodel_name: { type: 'string' },
                                        submodel: { type: 'string' },
                                    },
                                    required: [],
                                },
                                year: {
                                    type: 'object',
                                    properties: {
                                        year_id: { type: 'string' },
                                        year_name: { type: 'string' },
                                        year: { type: 'string' },
                                    },
                                    required: [],
                                },
                                engine: {
                                    type: 'object',
                                    properties: {
                                        engine_id: { type: 'string' },
                                        engine_name: { type: 'string' },
                                        engine: { type: 'string' },
                                    },
                                    required: [],
                                },

                            },
                            required: [],
                        },
                        selectedAttributes: {
                            type: 'object',
                            properties: {
                                year: { type: 'string' },
                                make: { type: 'string' },
                                model: { type: 'string' },
                                submodel: { type: 'string' },
                                engine: { type: 'string' },
                                part: { type: 'string' },
                                brand: { type: 'string' },
                            },
                            required: [],
                        },
                        pageType: { type: 'string' },
                        canonicalUri: { type: 'string' },
                        additionalProperties: true,

                    },

                },
                additionalProperties: false,

            },
            additionalProperties: false,
            required: [] // Make all fields optional

        },
        400: {
            type: 'object',
            properties: {
                message: { type: 'string' },
                error: { type: "string" }
            }
        },
    }
};



// Define the JSON schema for response validation




export default PagesSchema
