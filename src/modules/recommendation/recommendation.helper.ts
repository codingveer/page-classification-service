import { RecommendationsResponse, RecommendationsResultType } from "@constructor-io/constructorio-node/src/types"
import { IRecommendationRequestQS, InventoryResponse, RecommendationResponse, UpdatePriceObject, UpdatedPricing, VehicleFilter } from "./recommendation.type"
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

export const formatResponse = async (
    constructorData: RecommendationsResponse, 
    domain: string, 
    itemCount: number, 
    hasVehicleFilter: boolean
) => {
    if (!constructorData?.response?.results?.length) {
        return []
    }

    const rtpi = new Rtpi();
    const inventory = new Inventory();
    const results = constructorData.response.results as Partial<RecommendationsResultType>[]
    const productIds: string[] = results.map((rec: Partial<RecommendationsResultType>) => {
        return rec?.data?.id ?? ''
    });

    const pricingPromise = rtpi.getUpdatedPrices(productIds, domain);
    const inventoryPromise = inventory.getInventoryPromiseByIdBatch(productIds)
    const [updatedPricingObject, inventoryDetails]: [updatedPricingObject: UpdatePriceObject, inventoryDetails: InventoryResponse] = await Promise.all([pricingPromise, inventoryPromise])

    const finalResponse: RecommendationResponse[] = []
    results.forEach((rec: Partial<RecommendationsResultType>) => {
        const currentProductId = rec?.data?.id;
        const hasInventory = inventoryDetails[currentProductId][0].stock
        if (hasInventory && finalResponse.length < itemCount - 5) {
            const data = rec.data
            const partNameFacet = data?.facets ? data.facets.find((facet: { name: string, values: string[] }) => facet.name === 'Part') : '';
            const part = partNameFacet && partNameFacet.values.length ? partNameFacet.values[0] : '';
            const pricing = getPricingDetails(updatedPricingObject[currentProductId])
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
                    isDirectFit: hasVehicleFilter ? !data?.isUniversal : false,
                    isVendor: data?.isVendor ?? false,
                    mfrNumber: data?.mfrNumber ?? '',
                    productId: data?.productId ?? '',
                    sku: data?.sku,
                    skuStatus: data?.skuStatus ?? '',
                    team_id: data?.team_id ?? 0,
                    part,
                    price: pricing.regularPrice,
                    strategyId: rec?.strategy?.id ?? '',
                    resultId: rec.result_id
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
        filters = {},
        vehicle = null
    } = query;

    const vehicleFilter = vehicle && createFitmentFilter(vehicle) 

    if (strategiesRequireFilters.includes(podName)) {
        validateFilter(filters);
        const formattedFilters: {[key:string] : string | string[]} = vehicleFilter ? vehicleFilter : {}
        Object.keys(filters).forEach(key => {
            formattedFilters[key] = filters[key]
        })
        return {
            filters: formattedFilters
        };
    } else if (strategiesRequireTerm.includes(podName)) {
        validateFilter({ term });
        return {
            term: term,
            ...(vehicleFilter && {filters: vehicleFilter})
        };
    } else if (strategiesRequireItemIds.includes(podName)) {
        return {
            itemIds: itemId,
            ...(vehicleFilter && {filters: vehicleFilter})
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

const replaceSpaceByDoubleUnderscore = (value: string) => {
    if (!value) {
        return '';
    }
  
    return value.replace(/ /g, '__');
};
  
const createFitmentFilter = (vehicle: VehicleFilter) => {
    const fitment = `${vehicle.year}_${replaceSpaceByDoubleUnderscore(vehicle.make)}_${replaceSpaceByDoubleUnderscore(vehicle.model)}${vehicle.submodel ? `_${replaceSpaceByDoubleUnderscore(vehicle.submodel)}` : '_*'}${vehicle.engine && vehicle.engine ? `_${replaceSpaceByDoubleUnderscore(vehicle.engine)}` : '_*'}`;
  
    return { fitment: [fitment, 'universal'] };
};
