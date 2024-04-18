export interface ShippingOptionsResponse {
    data: Data[]
}

export interface Data {
    SKU: string,
    brand_text: string,
    delivery_date: string,
    service_level: string,
    stock: number,
    status: string,
    errmsg: string,
    shipping_type: string,
}

export interface Results {
    serviceLevel: string,
    deliveryDate: string,
    status: string,
    errmsg: string,
    shippingType: string
    shippingOptions: object,
    stock: number
}

export interface Prev {
    sku: string;
    brandText: string;
    stock: number;
    errors: object[];
    shippingType: string;
    shippingOptions?: object
}

export interface GetEstimatedDeliveryDatesResponse {
    sku: string;
    brandText: string;
    stock: number;
    errors: string[];
    shippingType: string;
    shippingOptions: {
        Ground: string;
    };
}
