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
    oneOf: [
        {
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
                }
            }
        },
        { type: 'null' }
    ]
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

const searchSchema = {
    queryString: SearchRequestSchema,
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        products: Product
                    }
                }
            }
        },
        400: {
            type: 'object',
            properties: {
                message: { type: 'string' },
                error: { type: "string" }
            }
        }
    }
};

export default searchSchema
