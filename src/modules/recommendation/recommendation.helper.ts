import { RecommendationsResponse, RecommendationsResultType } from "@constructor-io/constructorio-node/src/types"
import { IRecommendationRequestQS } from "./recommendation.type"
import InvalidParameterError from "../../utils/errors/InvalidParameter"

const strategiesRequireTerm = [
    "Query Recommendations"
]
const strategiesRequireFilters = [
    "Filtered",
    "Other products from this category"
]
const strategiesRequireItemdids = [
    "Complementary",
    "Alternative",
    "Customers Also Purchased",
    "Bundles",
    "You may also like"
]

export const formatResponse = (constructorData: RecommendationsResponse) => {
    return constructorData?.response?.results?.map((reccom: Partial<RecommendationsResultType>) => {
        return {
            id: reccom.data?.id,
            value: reccom.value,
            url: reccom.data?.url,
            price: reccom.data?.price,
            image_url: reccom.data?.image_url,
        }
    })
}

export const validateFilter = (jsonObject: { [key: string]: any }) => {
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
        strategy,
        filterName = '',
        filterValue = ''
    } = query;

    if (strategiesRequireFilters.includes(strategy)) {
        validateFilter({ filterName, filterValue });
        return {
            filters: {
                [filterName]: filterValue
            }
        };
    } else if (strategiesRequireTerm.includes(strategy)) {
        validateFilter({ term });
        return {
            term: term
        };
    } else if (strategiesRequireItemdids.includes(strategy)) {
        validateFilter({ itemId });
        return {
            itemIds: itemId
        };
    } else {
        return {};
    }
}
