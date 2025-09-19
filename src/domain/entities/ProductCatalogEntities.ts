/**
 * Core entities for the Product Catalog Aggregation domain
 * These entities represent the fundamental business objects and data structures
 */

export interface ProductMappingConfiguration {
    category: string;
    mappings: Record<string, number>;
    version?: string;
    lastUpdated?: Date;
}

export interface CatalogProduct {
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

export interface ProductSearchFilter {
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
    products: CatalogProduct[];
    total: number;
    page: number;
    pageSize: number;
    facets?: Record<string, any>;
}

export interface CatalogConfigurationItem<T = any> {
    key: string;
    value: T;
    category: string;
    description?: string;
    validationSchema?: any;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// Type aliases for backward compatibility during transition
export type ProductMapping = ProductMappingConfiguration;
export type Product = CatalogProduct;
export type ProductFilter = ProductSearchFilter;
export type ConfigurationItem<T = any> = CatalogConfigurationItem<T>;