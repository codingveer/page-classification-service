import { RecommendationsResponse, RecommendationsResultType } from "@constructor-io/constructorio-node/src/types"
import { IRecommendationRequestQS, Pricing } from "./recommendation.type"
import InvalidParameterError from "../../utils/errors/InvalidParameter"
import Rtpi from "../../utils/shared/Rtpi"

const strategiesRequireTerm = [
    "nomatch_1_query",
]
const strategiesRequireFilters = [
    "search_page_1",
    "item_page_3"
]
const strategiesRequireItemdids = [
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

export const formatResponse = (constructorData: RecommendationsResponse) => {
    const rtpi = new Rtpi()
    const results = constructorData?.response?.results?.map((reccom: Partial<RecommendationsResultType>) => {
        const partNameFacet = reccom?.data?.facets ? reccom.data.facets.find((facet: {name: string, values: string[] }) => facet.name === 'Part') : '';
        const part = partNameFacet && partNameFacet.values.length ? partNameFacet.values[0] : 'Mirror';
        const price = reccom?.data?.price ?? ''
        const pricing = getPricingDetails(reccom.data?.pricing, price)
        return {
            id: reccom.data?.id,
            title: reccom.value,
            src: reccom.data?.image_url,
            pricing,
            brand: reccom.data?.brand,
            isClearance: reccom.data?.isClearance ?? 0,
            isPlBrand: reccom.data?.isPlBrand ?? false,
            isPla: reccom.data?.isPla ?? false,
            isUniversal: reccom.data?.isUniversal ?? 0,
            isVendor: reccom.data?.isVendor ?? false,
            mfrNumber: reccom.data?.mfrNumber ?? '',
            productId: reccom.data?.productId ?? '',
            sku: reccom.data?.sku,
            skuStatus: reccom.data?.skuStatus ?? '',
            team_id: reccom.data?.team_id ?? 0,
            part,
            price: pricing.regularPrice
        }
    })

    // const pricingPromise 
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
    } else if (strategiesRequireItemdids.includes(podName)) {
        validateFilter({ itemId });
        return {
            itemIds: itemId
        };
    } else {
        return {};
    }
}

export const getPricingDetails = (pricingDetails: Pricing, price: string) => {
    const regularPrice = +price || 0;
    const corePrice = pricingDetails
    && pricingDetails.core_price ? +pricingDetails.core_price : 0;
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
    const shippingFactor = pricingDetails
    && pricingDetails.shipping_factor ? +pricingDetails.shipping_factor : 0;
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
        shippingFactor,
        specialPrice,
    };
};
