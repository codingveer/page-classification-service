/**
 * Infrastructure Persistence Types
 * Centralized type definitions for persistence layer
 */

// MongoDB Document Structure
export interface ProductMappingDocument {
    category: string;
    products: Array<{
        sku: string;
        value: number;
    }>;
    version: string;
    lastUpdated: Date;
}

// Mapping Statistics for MongoDB
export interface MappingStats {
    totalCategories: number;
    totalProducts: number;
    avgProductsPerCategory: number;
    lastUpdated: Date;
}

// Migration Types
export interface MigrationResult {
    success: boolean;
    categoriesMigrated: number;
    totalProducts: number;
    duration: number;
    errors: string[];
    verificationPassed: boolean;
}

export interface ValidationResult {
    isValid: boolean;
    errors: string[];
}

export interface VerificationResult {
    success: boolean;
    errors: string[];
}

export interface BackupResult {
    success: boolean;
    timestamp: string;
    recordCount: number;
    error?: string;
}

export interface RollbackResult {
    success: boolean;
    categoriesRolledBack: number;
    error?: string;
}

// Dependency Injection Types
export type ServiceIdentifier = string | symbol;
export type ServiceFactory<TService = any> = () => TService;
export type ServiceInstance<TService = any> = TService;

export interface ServiceRegistration<TService = any> {
    factory: ServiceFactory<TService>;
    lifecycle: ServiceLifecycle;
    instance?: ServiceInstance<TService>;
}

export enum ServiceLifecycle {
    Transient = 'transient',
    Singleton = 'singleton',
    Scoped = 'scoped'
}