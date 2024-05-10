export interface InventoryByIdRequest {
    id: number
}

export interface InventoryBySkuBrandRequest {
    sku: string,
    brand: string
}

export interface InventoryByIdBatchRequest {
    items: Array<number>
}

export interface InventoryBySkuBrandBatchRequest {
    items: Array<number | string>
}

export interface InventoryResponse {
    [key: string]: InventoryDetails[]
}

export interface InventoryBody {
    client_id?: string;
    data: {
        clientId?: string;
        items: number[];
    };
}

export interface InventoryRes {
    data: {
        data: InventoryDetails[]
    }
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