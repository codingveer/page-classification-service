import { RecommendationsResponse, RecommendationsResultType } from "@constructor-io/constructorio-node/src/types"
import { IRecommendationRequestQS } from "./recommendation.type"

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

export const makeFilterParameters = (query: IRecommendationRequestQS) => {
    const {
        term = '',
        itemId = '',
        strategy,
        filterName = '',
        filterValue = ''
    } = query

    switch (strategy) {
        case "Filtered":
        case "Other products from this category":
            return {
                filters: {
                    [filterName] : filterValue
                }
            }
        case "Query Recommendations":
            return {
                term: term
            }
        case "Complementary":
        case "Alternative":
        case "Customers Also Purchased":
        case "Bundles":
        case "You may also like":
            return {
                itemIds: itemId
            }
        default:
            return {}
    }
}