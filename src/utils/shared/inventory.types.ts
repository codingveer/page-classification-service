// Minimal inventory types to maintain compatibility
// These types were moved here after removing the unused inventory module

export interface InventoryBody {
    items?: any[];
    data?: any;
    client_id?: string;
    [key: string]: any; // Allow additional properties
}

export interface InventoryDetails {
    data: any;
    items: any[];
    [key: string]: any;
}

export interface InventoryRes {
    data: any;
    [key: string]: any;
}

export interface InventoryResponse {
    status: string;
    data: any;
    [key: string]: any;
}