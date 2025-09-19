/**
 * Application Service Types
 * Centralized type definitions for application layer services
 */

import { ProductMappingConfiguration } from '../domain/entities';

// Product Catalog Mapping Service Interface
export interface ProductCatalogMappingServiceInterface {
    getCategoryMapping(category: string): Promise<Record<string, number> | null>;
    getAllCategoryMappings(): Promise<Record<string, Record<string, number>>>;
    setCategoryMapping(category: string, mappings: Record<string, number>): Promise<void>;
    invalidateCategoryCache(category?: string): Promise<void>;
    validateMappingConfiguration(mappingConfig: ProductMappingConfiguration): Promise<boolean>;
    getCatalogMappingStatistics(): Promise<{ totalCategories: number; totalMappings: number; lastUpdated: Date; }>;

    // Backward compatibility methods
    getMapping(category: string): Promise<Record<string, number> | null>;
    getAllMappings(): Promise<Record<string, Record<string, number>>>;
    setMapping(category: string, mappings: Record<string, number>): Promise<void>;
    invalidateCache(category?: string): Promise<void>;
    validateMapping(mappingConfig: ProductMappingConfiguration): Promise<boolean>;
    getMappingStats(): Promise<{ totalCategories: number; totalMappings: number; lastUpdated: Date | null; }>;
}

// Database Service Types
export interface MappingStatistics {
    totalCategories: number;
    totalProducts: number;
    totalMappings: number;
    averageProductsPerCategory: number;
    largestCategory: string;
    largestCategorySize: number;
    smallestCategory: string;
    smallestCategorySize: number;
    lastUpdated: Date;
}

export interface CategoryMapping {
    category: string;
    value: number;
}

export interface BatchMappingUpdate {
    category: string;
    mappings: Record<string, number>;
}

export interface BatchUpdateResult {
    successful: string[];
    failed: Array<{
        category: string;
        error: string;
    }>;
    totalProcessed: number;
}