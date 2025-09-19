/**
 * Core Domain Entity Types
 * Centralized type definitions for all domain entities
 */

// Product Catalog Types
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

// PageType Related Types
export interface PageTypeItem {
    id: number;
    value: string;
    type: string;
    key: string;
    make_key?: string;
    make_id?: number;
    cylinder?: string;
    liter?: string;
}

export interface GroupedPageTypeData {
    [type: string]: PageTypeItem[];
}

export interface IndexedPageTypeData {
    [key: string]: PageTypeItem;
}

// Legacy type aliases for backward compatibility
export type ProductMapping = ProductMappingConfiguration;
export type Product = CatalogProduct;
export type ProductFilter = ProductSearchFilter;
export type ConfigurationItem<T = any> = CatalogConfigurationItem<T>;