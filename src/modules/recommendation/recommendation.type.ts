export interface IRecommendationRequestQS {
    strategy: string,
    itemId?: string,
    userId?: string,
    term?: string,
    filterName?: string,
    filterValue?: string
}

export interface IRecommendationRequestParams {
    podName: string
}