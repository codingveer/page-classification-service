export interface QueryType {
    op?: string;
    sku?: string;
    brand?: string;
    skus?: string;
    size?: number
    userId?: string
    force_index?: string
    vehicle?: Vehicle;
    productIds?: string;
    stk?: string;
    section?: string;
    part?: string;
    filterByVehicle?: string;
}

export interface Vehicle {
    engine?: string;
    make?: string;
    model?: string;
    submodel?: string;
    year?: string;
    cylinders?: string;
    liter?: string;
}