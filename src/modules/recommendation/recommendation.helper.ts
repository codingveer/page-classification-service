import { RecommendationsResponse, RecommendationsResultType } from "@constructor-io/constructorio-node/src/types"
import { IRecommendationRequestQS, InventoryResponse, RecommendationResponse, UpdatePriceObject, UpdatedPricing } from "./recommendation.type"
import InvalidParameterError from "../../utils/errors/InvalidParameter"
import Rtpi from "../../utils/shared/Rtpi"
import Inventory from "../../utils/shared/Inventory"

const strategiesRequireTerm = [
    "nomatch_1_query",
]
const strategiesRequireFilters = [
    "search_page_1",
    "item_page_3"
]
const strategiesRequireItemIds = [
    "pdp_2_comp",
    "pdp_1_alt",
    "cart_page_1",
    "plp_2",
    "plp_1",
    "similarskus",
    "bundles",
    "item_page_1",
    "item_page_2"
]

export const formatResponse = async (constructorData: RecommendationsResponse, domain: string) => {
    if (!constructorData?.response?.results?.length) {
        return []
    }

    const rtpi = new Rtpi();
    const inventory = new Inventory();
    const results = constructorData.response.results as Partial<RecommendationsResultType>[]
    const productIds: string[] = results.map((rec: Partial<RecommendationsResultType>) => {
        return rec?.data?.id ?? ''
    });

    // const pricingPromise = rtpi.getUpdatedPrices(productIds, domain);
    // const inventoryPromise = inventory.getInventoryByIdBatch(productIds)
    // const [updatedPricingObject, inventoryDetails]: [updatedPricingObject: UpdatePriceObject, inventoryDetails: InventoryResponse] = await Promise.all([pricingPromise, inventoryPromise])
    const inventoryPromise = inventory.getInventoryByIdBatch(productIds)
    const [inventoryDetails]: [inventoryDetails: InventoryResponse] = await Promise.all([inventoryPromise])

    const finalResponse: RecommendationResponse[] = []
    results.forEach((rec: Partial<RecommendationsResultType>) => {
        const currentProductId = rec?.data?.id;
        const hasInventory = inventoryDetails[currentProductId][0].stock
        if (true && finalResponse.length < 5) {
            const data = rec.data
            const partNameFacet = data?.facets ? data.facets.find((facet: { name: string, values: string[] }) => facet.name === 'Part') : '';
            const part = partNameFacet && partNameFacet.values.length ? partNameFacet.values[0] : '';
            const pricing = getPricingDetails(rec.data?.pricing)
            finalResponse.push(
                {
                    id: data?.id,
                    title: rec.value ?? '',
                    src: data?.image_url,
                    pricing,
                    brand: data?.brand,
                    isClearance: data?.isClearance ?? 0,
                    isPlBrand: data?.isPlBrand ?? false,
                    isPla: data?.isPla ?? false,
                    isUniversal: data?.isUniversal ?? 0,
                    isVendor: data?.isVendor ?? false,
                    mfrNumber: data?.mfrNumber ?? '',
                    productId: data?.productId ?? '',
                    sku: data?.sku,
                    skuStatus: data?.skuStatus ?? '',
                    team_id: data?.team_id ?? 0,
                    part,
                    price: pricing.regularPrice
                }
            )
        }
    })

    return finalResponse
}

export const validateFilter = (jsonObject: { [key: string]: string }) => {
    const invalidKeys: string[] = [];

    for (const [key, value] of Object.entries(jsonObject)) {
        if (!value) {
            invalidKeys.push(key);
        }
    }

    if (invalidKeys.length) {
        const errorMessage = `${invalidKeys.join(', ')} query ${invalidKeys.length === 1 ? 'parameter is' : 'parameters are'} missing.`;
        throw new InvalidParameterError(400, errorMessage);
    }
}

export const makeFilterParameters = (query: IRecommendationRequestQS, podName: string) => {
    const {
        term = '',
        itemId = '',
        filterName = '',
        filterValue = ''
    } = query;

    if (strategiesRequireFilters.includes(podName)) {
        validateFilter({ filterName, filterValue });
        return {
            filters: {
                [filterName]: filterValue
            }
        };
    } else if (strategiesRequireTerm.includes(podName)) {
        validateFilter({ term });
        return {
            term: term
        };
    } else if (strategiesRequireItemIds.includes(podName)) {
        validateFilter({ itemId });
        return {
            itemIds: itemId
        };
    } else {
        return {};
    }
}

export const getPricingDetails = (pricingDetails: UpdatedPricing) => {
    const regularPrice = pricingDetails
        && pricingDetails.regular_price ? +pricingDetails.regular_price : 0;
    const corePrice = pricingDetails
        && pricingDetails.core ? +pricingDetails.core : 0;
    const handling = pricingDetails
        && pricingDetails.handling ? +pricingDetails.handling : 0;
    const listPrice = pricingDetails
        && pricingDetails.list_price ? +pricingDetails.list_price : 0;
    const saveAmount = pricingDetails
        && pricingDetails.save_amount ? +pricingDetails.save_amount : 0;
    const savePercent = pricingDetails
        && pricingDetails.save_amount ? +pricingDetails.save_amount : 0;
    const shipping = pricingDetails
        && pricingDetails.shipping ? +pricingDetails.shipping : 0;
    const specialPrice = pricingDetails
        && pricingDetails.special_price ? +pricingDetails.special_price : 0;

    return {
        regularPrice,
        corePrice,
        handling,
        listPrice,
        saveAmount,
        savePercent,
        shipping,
        specialPrice,
    };
};
