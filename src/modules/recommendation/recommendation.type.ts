export interface IRecommendationRequestQS {
    itemId?: string | string[],
    userId?: string,
    term?: string,
    domain?: string
    itemCount?: number
    filters?: { [key: string]: string }
    vehicle?: VehicleFilter;
    force_index?: string;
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
    save_percent: number;
    special_price: string;
    regular_price: string;
    shipping_factor: string;
}

export interface UpdatedPricing {
    id: number;
    sku: string;
    regular_price: string;
    list_price: string;
    shipping: string;
    handling: string;
    core: string;
    map: string;
    warranty_price: string;
    warranty_product_price: string;
    isavailable: string;
    all_qty: string;
    always_on_flag: string;
    special_price: number;
    save_amount: number;
    save_percent: number;
}

export interface UpdatePriceObject {
    [key: string]: UpdatedPricing
}

export interface InventoryDetails {
    product_id: number;
    sku: string;
    brand_text: string;
    price: number;
    list_price: number;
    shipping: number;
    handling: number;
    shipping_type: string;
    core: number;
    map: number;
    warranty_price: number;
    warranty_product_price: number;
    save_amount: number;
    save_percentage: number;
    stock: number;
    status: string;
}

export interface PricingResponse {
    data: {
        data: UpdatePriceObject
    }
}

export interface InventoryRes {
    data: {
        data: InventoryDetails[]
    }
}

export interface InventoryResponse {
    [key: string]: InventoryDetails[]
}

export interface InventoryBody {
    data: {
        clientId: string;
        items: string[];
    };
}

export interface RecommendationResponse {
    id: string;
    title: string;
    src: string;
    pricing: FinalPricingDetails;
    brand: string;
    isClearance: number;
    isPlBrand: boolean;
    isPla: boolean;
    isUniversal: number;
    isDirectFit: boolean;
    isVendor: boolean;
    mfrNumber: string;
    productId: string;
    sku: string;
    skuStatus: string;
    team_id: number;
    part: string;
    price: number;
    strategyId: string;
    resultId: string;
    categoryLevelOne: string;
    categoryLevelTwo: string;
    categoryLevelThree: string;
}

export interface FinalPricingDetails {
    regularPrice: number;
    corePrice: number;
    handling: number;
    listPrice: number;
    saveAmount: number;
    savePercent: number;
    shipping: number;
    specialPrice: number;
}

export interface VehicleFilter {
    year?: string;
    make?: string;
    model?: string;
    submodel?: string;
    engine?: string
}

export interface AllFilters {
    filters: {
        [key: string]: string | string[]
    }
    term?: string;
    itemIds?: string | string[]
}


