export interface ProductMapping {
    category: string;
    mappings: Record<string, number>;
    version?: string;
    lastUpdated?: Date;
}

export interface Product {
    id: string;
    sku: string;
    name: string;
    category: string;
    make?: string;
    model?: string;
    year?: string;
    price?: number;
    availability?: boolean;
    metadata?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}

export interface ProductFilter {
    category?: string;
    make?: string;
    model?: string;
    year?: string;
    priceMin?: number;
    priceMax?: number;
    availability?: boolean;
    search?: string;
}

export interface ProductSearchResult {
    products: Product[];
    total: number;
    page: number;
    pageSize: number;
    facets?: Record<string, any>;
}

export interface ConfigurationItem<T = any> {
    key: string;
    value: T;
    category: string;
    description?: string;
    validationSchema?: any;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}