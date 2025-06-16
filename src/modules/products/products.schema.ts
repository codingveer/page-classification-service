const productSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        id: { type: ['string', 'number'] }, // Allow multiple types
        uid: { type: ['string', 'null'] },
        pid: { type: ['string', 'null'] },
        productId: { type: ['string', 'null'] },
        sku: { type: ['string', 'number'] },
        mfrNumber: { type: ['string', 'null'] },
        description: { type: ['string', 'null'] },
        brand: { type: ['string', 'null'] },
        part: { type: ['string', 'null'] },
        pricingStatusId: { type: ['integer', 'number', 'null'] },
        skuMoverRank: { type: ['string', 'null'] },
        isUniversal: { type: ['boolean', 'null'] },
        isNew: { type: ['integer', 'number', 'boolean', 'null'] },
        publishChannelId: { type: ['string', 'null'] },
        tools: {
            type: 'array',
            items: { type: ['string', 'number'] }
        },
        pricing: {
            type: 'object',
            properties: {
                regularPrice: { type: ['number', 'string', 'null'] },
                saveAmount: { type: ['number', 'string', 'null'] },
                savePercent: { type: ['integer', 'number', 'string', 'null'] },
                listPrice: { type: ['number', 'string', 'null'] },
                shipping: { type: ['number', 'string', 'null'] },
                handling: { type: ['number', 'string', 'null'] },
                specialPrice: { type: ['number', 'string', 'null'] },
                corePrice: { type: ['number', 'string', 'null'] },
                shippingFactor: { type: ['integer', 'number', 'string', 'null'] }
            }
        },
        skuTitle: { type: ['string', 'null'] },
        productUri: { type: ['string', 'null'] },
        productImageUrl: { type: ['string', 'null'] },
        productAttributes: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    label: { type: ['string', 'null'] },
                    value: { type: ['string', 'null'] }
                }
            }
        },
        skuStatus: { type: ['string', 'null'] },
        bestSeller: { type: ['boolean', 'null'] },
        isClearance: { type: ['integer', 'number', 'boolean', 'null'] },
        isMadeToOrder: { type: ['boolean', 'null'] },
        isPlBrand: { type: ['boolean', 'null'] },
        topLevelCategory: { type: ['string', 'null'] },
        category: { type: ['string', 'null'] },
        subCategory: { type: ['string', 'null'] },
        averageRating: { type: ['string', 'number', 'null'] },
        reviewCount: { type: ['string', 'number', 'null'] },
        fitNotes: { type: ['array', 'null'] },
        isVendor: { type: ['boolean', 'null'] },
        isVehicleFit: { type: ['boolean', 'null'] },
        questionCount: { type: ['string', 'number', 'null'] },
        answerCount: { type: ['string', 'number', 'null'] },
        isKit: { type: ['integer', 'string','number', 'boolean', 'null'] },
        kitType: { type: ['string', 'null'] },
        upsellProductIds: {
            type: 'array',
            items: { type: ['integer', 'number', 'string'] }
        },
        upsellSetKitProductIds: { type: ['array', 'null'] },
        componentSkuQuantity: {
            type: ['object', 'null'],
            additionalProperties: true
        },
        setKitProductIds: {
            type: 'array',
            items: { type: ['string', 'number'] }
        },
        team_id: { type: ['integer', 'number', 'null'] },
        hasFitNote: { type: ['null', 'boolean'] },
        seRequired: { type: ['null', 'boolean'] },
        merchPart: { type: ['array', 'null'] },
        recommendedProductId: { type: ['array', 'null'] },
        lifetimeReplacement: { type: ['integer', 'number', 'boolean', 'null'] },
        interchangeProductId: { type: ['array', 'null'] },
        vKitType: { type: ['string', 'null'] },
        extendedProductProtection: { type: ['boolean', 'null'] },
        ShippingProductProtection: { type: ['boolean', 'null'] },
        extendedProductProtectionCategory: { type: ['string', 'null'] },
        selectedVehicle: {
            type: 'object',
            properties: {
                make: { type: ['string', 'null'] },
                model: { type: ['string', 'null'] },
                submodel: { type: ['string', 'null'] },
                year: { type: ['string', 'number', 'null'] },
                engine: { type: ['string', 'null'] }
            }
        },
        productOptionsEnabled: { type: ['boolean', 'null'] },
        isPla: { type: ['boolean', 'null'] },
        repairTools: { type: ['null', 'object'] },
        page: { type: ['string', 'null'] },
        attributes: {
            type: 'object',
            additionalProperties: {
                type: 'object',
                additionalProperties: true
            }
        },
        cloudinaryAssets: {
            type: 'object',
            properties: {
                images: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            asset_id: { type: ['string', 'null'] },
                            public_id: { type: ['string', 'null'] },
                            version: { type: ['integer', 'number', 'null'] },
                            format: { type: ['string', 'null'] },
                            width: { type: ['integer', 'number', 'null'] },
                            height: { type: ['integer', 'number', 'null'] },
                            type: { type: ['string', 'null'] },
                            created_at: { type: ['string', 'null'] },
                            metadata: {
                                type: 'array',
                                items: {
                                    type: 'object',
                                    properties: {
                                        external_id: { type: ['string', 'null'] },
                                        label: { type: ['string', 'null'] },
                                        type: { type: ['string', 'null'] },
                                        value: {
                                            type: 'object',
                                            properties: {
                                                external_id: { type: ['string', 'null'] },
                                                value: { type: ['string', 'null'] }
                                            }
                                        }
                                    }
                                }
                            },
                            resource_type: { type: ['string', 'null'] },
                            asset_type: { type: ['string', 'null'] },
                            context: {
                                type: 'object',
                                properties: {
                                    custom: {
                                        type: 'object',
                                        properties: {
                                            'mp-primary': { type: ['string', 'boolean', 'null'] }
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
                spinImages: { type: 'array' },
                externalVideos: { type: 'array' },
                internalVideos: { type: 'array' },
                documents: { type: 'array' }
            }
        },
        kitData: { type: 'array' },
        setKitData: { type: ['null', 'array'], additionalProperties: true },
        upsellProducts: { type: ['null', 'object'] },
        recommendedProducts: { type: ['null', 'object'] },
    }
};

const productsSchema = {
    querystring: {
        type: 'object',
        properties: {
            q: { type: 'string' },
        }
    },
    response: {
        200: productSchema
    }
}

export {
    productsSchema,
    productSchema
}
