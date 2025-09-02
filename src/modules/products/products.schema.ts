const productSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        id: { type: ['string', 'number'] },
        uid: { type: ['string', 'null'] },
        pid: { type: ['string', 'null'] },
        productId: { type: ['string', 'null'] },
        sku: { type: ['string', 'number'] },
        mfrNumber: { type: ['string', 'null'] },
        description: { type: ['string', 'null'] },
        brand: { type: ['string', 'null'] },
        part: { type: ['string', 'null'] },
        isUniversal: { type: ['boolean', 'null'] },
        isNew: { type: ['integer', 'number', 'boolean', 'null'] },
        publishChannelId: { type: ['string', 'null'] },
        tools: { type: 'array', items: { type: ['string', 'number'] } },
        pricing: {
            type: 'object',
            additionalProperties: true,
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
        productAttributes: { oneOf: [ { type: 'object', additionalProperties: true }, { type: 'array', items: {} } ] },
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
        fitNotes: {
            type: ['array', 'null'],
            items: {
                type: 'object',
                properties: {
                    year: { type: ['string', 'number', 'null'] },
                    make: { type: ['string', 'null'] },
                    model: { type: ['string', 'null'] },
                    submodel: { type: ['string', 'null'] },
                    engine: { type: ['string', 'null'] },
                    fnotes: { type: ['string', 'null'] }
                },
                additionalProperties: false
            }
        },
        isVendor: { type: ['boolean', 'null'] },
        isVehicleFit: { type: ['boolean', 'null'] },
        questionCount: { type: ['string', 'number', 'null'] },
        answerCount: { type: ['string', 'number', 'null'] },
        isKit: { type: ['integer', 'string', 'number', 'boolean', 'null'] },
        kitType: { type: ['string', 'null'] },
        upsellProductIds: { type: 'array', items: { type: ['integer', 'number', 'string'] } },
        upsellSetKitProductIds: { type: ['array', 'null'] },
        componentSkuQuantity: { type: ['object', 'null'], additionalProperties: true },
        setKitProductIds: { type: 'array', items: { type: ['string', 'number'] } },
        team_id: { type: ['integer', 'number', 'null'] },
        pricingStatusId: { type: ['integer', 'number', 'null'] },
        hasFitNote: { type: ['null', 'boolean'] },
        seRequired: { type: ['null', 'boolean'] },
        merchPart: { type: ['array', 'null'] },
        recommendedProductId: { type: ['array', 'null'] },
        lifetimeReplacement: { type: ['integer', 'number', 'boolean', 'null'] },
        interchangeProductId: { type: ['array', 'null'] },
        highlights: { type: ['array', 'null'] },
        vKitType: { type: ['string', 'null'] },
        extendedProductProtection: { type: ['boolean', 'null'] },
        ShippingProductProtection: { type: ['boolean', 'null'] },
        extendedProductProtectionCategory: { type: ['string', 'null'] },
        selectedVehicle: {
            type: 'object',
            properties: {
                year: { type: ['string', 'number', 'null'] },
                make: { type: ['string', 'null'] },
                model: { type: ['string', 'null'] },
                submodel: { type: ['string', 'null'] },
                engine: { type: ['string', 'null'] }
            }
        },
        productOptionsEnabled: { type: ['boolean', 'null'] },
        isPla: { type: ['boolean', 'null'] },
        repairTools: { type: ['null', 'object'], additionalProperties: true },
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
                images: { type: 'array', items: { type: 'object', additionalProperties: true } },
                spinImages: { type: 'array', items: {} },
                externalVideos: { type: 'array', items: {} },
                internalVideos: { type: 'array', items: {} },
                documents: { type: 'array', items: {} }
            },
            additionalProperties: true
        },
        kitData: { type: ['null', 'array'], items: { type: 'object', additionalProperties: true } },
        setKitData: { type: ['null', 'array'], items: { type: 'object', additionalProperties: true } },
        upsellProducts: { type: ['null', 'object'] },
        recommendedProducts: { type: ['null', 'object'] },
        isPASresponse: { type: 'boolean', default: true },
    }
};

const productsSchema = {
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        products: {
                            type: 'array',
                            items: productSchema
                        },
                        responseTime: { type: 'string' },
                    },
                },
                isCachedResponse: { type: 'boolean' },
                cacheKey: { type: 'string' }

            },
        }
    }
}

export {
    productsSchema,
    productSchema
}
