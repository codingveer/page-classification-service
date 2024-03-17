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

export interface Pricing {
    handling: string;
    shipping: string;
    core_price: string;
    list_price: string;
    save_amount: number;
    special_price: string;
    regular_price: string;
    shipping_factor: string;
}
