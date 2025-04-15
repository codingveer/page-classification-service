const RefinementValue = {
    type: 'object',
    properties: {
        text: { type: 'string' },
        numRec: { type: 'integer' },
        value: { type: 'string' },
        link: { type: 'string' }
    }
};

export const Refinement = {
    type: 'object',
    properties: {
        name: { type: 'string' },
        values: {
            type: 'array',
            items: RefinementValue
        }
    }
};

export const SelectedRefinement = {
    type: 'object',
    properties: {
        link: { type: 'string' },
        name: { type: 'string' },
        treat: { type: 'string' },
        value: { type: 'string' }
    }
};

const ProductAttribute = {
    type: 'object',
    properties: {
        label: { type: 'string' },
        value: { type: 'string' }
    }
};

export const ProductItem = {
    type: 'object',
    properties: {
        id: { type: 'string' },
        productImageUrl: { type: 'string', format: 'uri' },
        skuTitle: { type: 'string' },
        productUri: { type: 'string' },
        topLevelCategory: { type: 'string' },
        category: { type: 'string' },
        subCategory: { type: 'string' },
        part: { type: 'string' },
        sku: { type: 'string' },
        mfrNumber: { type: 'string' },
        isUniversal: { type: 'boolean' },
        isPlBrand: { type: 'boolean' },
        hasFitNote: { type: 'boolean' },
        seRequired: { type: 'boolean' },
        brand: { type: 'string' },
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
        fitNotes: {
            type: 'array',
        },
        productAttributes: {
            type: 'array',
            items: ProductAttribute
        }
    }
};

const Vehicle = {
    make: { type: 'string' },
    model: { type: 'string' },
    year: { type: 'string' },
    submodel: { type: 'string' },
    engine: { type: 'string' }
}

export const Product = {
    type: 'object',
    properties: {
        items: {
            type: 'array',
            items: ProductItem
        },
        refinements: {
            type: 'object',
            properties: {
                available: {
                    type: 'array',
                    items: Refinement
                },
                selected: {
                    type: 'array',
                    items: SelectedRefinement
                }
            }
        },
        resultCount: { type: 'integer' },
        pagination: {
            type: 'object',
            properties: {
                numberOfPages: { type: 'integer' },
                currentPage: { type: 'integer' },
                productsPerPage: { type: 'integer' }
            }
        },
        sortBy: { type: 'string' },
        selectedPart: { type: 'string' },
        selectedBrand: { type: 'string' },
        selectedKeyword: { type: 'string' },
        selectedVehicle: {
            type: 'object',
            properties: Vehicle
        },
        vehicleKeyword: { type: 'boolean' },
        allUniversal: { type: 'boolean' },
        searchKeyword: { type: 'string' },
        resultId: { type: 'string' },
        request: {
            type: 'object',
            additionalProperties: true
        },
        isVehicleFit: { type: 'boolean' },
        productIds: {
            type: 'array',
            items: { type: 'string' }
        },
        isNlpSearch: { type: 'boolean' },
        retryWithNLP: { type: 'boolean' },
    }

};

const SearchRequestSchema = {
    type: 'object',
    properties: {
        q: { type: 'string' },
        refinements: {
            type: 'object',
            additionalProperties: { type: 'string' }
        },
        size: { type: 'integer' },
        itemperpage: { type: 'string' },
        currentpage: { type: 'string' },
        sort: { type: 'string' }
    },
    required: ['q']
}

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
