import { RecommendationsResponse, RecommendationsResultType } from "@constructor-io/constructorio-node/src/types"
import { AllFilters, IRecommendationRequestQS, InventoryResponse, RecommendationResponse, UpdatePriceObject, UpdatedPricing, VehicleFilter } from "./recommendation.type"
import InvalidParameterError from "../../utils/errors/InvalidParameter"
import Rtpi from "../../utils/shared/Rtpi"
import Inventory from "../../utils/shared/Inventory"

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
    const productIds: number[] = results.map((rec: Partial<RecommendationsResultType>) => {
        return rec?.data?.id ?? ''
    });

    const pricingPromise = rtpi.getUpdatedPrices(productIds, domain);
    const inventoryPromise = inventory.getInventoryByIdBatch(productIds)
    const [updatedPricingObject, inventoryDetails]: [updatedPricingObject: UpdatePriceObject, inventoryDetails: InventoryResponse] = await Promise.all([pricingPromise, inventoryPromise])

    const finalResponse: RecommendationResponse[] = []
    results.forEach((rec: Partial<RecommendationsResultType>) => {
        const currentProductId = rec?.data?.id;
        const hasInventory = inventoryDetails[currentProductId][0].stock
        if (hasInventory && finalResponse.length < itemCount - 5) {
            const data = rec.data
            const partNameFacet = data?.facets ? data.facets.find((facet: { name: string, values: string[] }) => facet.name === 'part') : '';
            const part = partNameFacet && partNameFacet.values.length ? partNameFacet.values[0] : '';
            const pricing = getPricingDetails(updatedPricingObject[currentProductId])
            const groupIds = data?.group_ids[0].split('>')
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
                    resultId: rec.result_id,
                    categoryLevelOne: groupIds[0],
                    categoryLevelTwo: groupIds[1],
                    categoryLevelThree: groupIds[2],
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

export const makeFilterParameters = (query: IRecommendationRequestQS) => {
    const {
        term = '',
        itemId = '',
        filters = {},
        vehicle = null
    } = query;

    let allFilters: AllFilters = {} as AllFilters
    const vehicleFilter = vehicle && createFitmentFilter(vehicle)

    if (Object.keys(filters).length) {
        validateFilter(filters);
        const formattedFilters: { [key: string]: string | string[] } = vehicleFilter ? vehicleFilter : {}
        Object.keys(filters).forEach(key => {
            formattedFilters[key] = filters[key]
        })
        allFilters = {
            filters: formattedFilters
        };
    }

    if (term) {
        validateFilter({ term });
        allFilters = {
            term: term,
            ...(vehicleFilter ? { filters: vehicleFilter, ...allFilters.filters } : allFilters),
        };
    }

    if (Array.isArray(itemId) ? itemId.length : !!itemId) {
        allFilters = {
            itemIds: itemId,
            ...(vehicleFilter ? { filters: vehicleFilter, ...allFilters.filters } : allFilters)
        };
    }

    if (!Object.keys(allFilters)?.length && vehicleFilter) {
        allFilters = {
            filters: vehicleFilter
        }
    }

    return allFilters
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
        && pricingDetails.save_percent ? +pricingDetails.save_percent : 0;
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
    const fitmentDetails = { fitment: [] };

    if (vehicle?.year && vehicle?.make && vehicle?.model) {
        let fitmentValue = `${vehicle.year}_${replaceSpaceByDoubleUnderscore(vehicle.make)}_${replaceSpaceByDoubleUnderscore(vehicle.model)}`;

        const subModelFitmentValue = vehicle.submodel
            ? `_${replaceSpaceByDoubleUnderscore(vehicle.submodel)}`
            : '_*';

        if (vehicle.engine) {
            // YMMS + all engine match case
            const allEngineFitment = fitmentValue + subModelFitmentValue + '_all';
            // YMM + all submodel and all engine case
            const ymmAllFitment = fitmentValue + "_all_all";

            fitmentDetails.fitment.push(allEngineFitment, ymmAllFitment);

            fitmentValue = fitmentValue + subModelFitmentValue +
                `_${replaceSpaceByDoubleUnderscore(vehicle.engine)}`;
        } else if (vehicle.submodel) {
            // ymm + all submodel but some engine match case
            const allSubModelFitment = fitmentValue + "_all_*";
            fitmentDetails.fitment.push(allSubModelFitment);

            fitmentValue = fitmentValue + subModelFitmentValue + '_*';
        } else {
            fitmentValue = fitmentValue + '_*_*';
        }

        fitmentDetails.fitment.push(fitmentValue, 'universal');
    }

    return fitmentDetails;
};

