/**
 * In-Memory Product Mapping Repository
 * Provides temporary storage for product mapping configurations during development and testing
 * Implements ProductMappingRepository interface with in-memory Map as the backing store
 */

import { ProductMappingRepository } from '../../domain/contracts/RepositoryContracts';
import { ProductMappingConfiguration } from '../../domain/entities/ProductCatalogEntities';

export class InMemoryProductMappingRepository implements ProductMappingRepository<ProductMappingConfiguration> {
    private readonly mappingStorage = new Map<string, ProductMappingConfiguration>();

    async getConfiguration(key: string): Promise<ProductMappingConfiguration | null> {
        const configuration = this.mappingStorage.get(key);
        return configuration || null;
    }

    async setConfiguration(key: string, value: ProductMappingConfiguration): Promise<void> {
        this.mappingStorage.set(key, {
            ...value,
            lastUpdated: new Date()
        });
    }

    async getAllConfigurations(): Promise<Record<string, ProductMappingConfiguration>> {
        const allConfigurations: Record<string, ProductMappingConfiguration> = {};
        for (const [key, configuration] of this.mappingStorage.entries()) {
            allConfigurations[key] = configuration;
        }
        return allConfigurations;
    }

    validateConfiguration(config: ProductMappingConfiguration): boolean {
        if (!config) {
            return false;
        }

        if (!config.category || typeof config.category !== 'string') {
            return false;
        }

        if (!config.mappings || typeof config.mappings !== 'object') {
            return false;
        }

        // Validate all mapping entries are string -> number pairs
        for (const [key, value] of Object.entries(config.mappings)) {
            if (typeof key !== 'string' || typeof value !== 'number') {
                return false;
            }
        }

        return true;
    }

    // BaseRepository interface implementation
    async findById(id: string): Promise<ProductMappingConfiguration | null> {
        return this.getConfiguration(id);
    }

    async findAll(): Promise<ProductMappingConfiguration[]> {
        return Array.from(this.mappingStorage.values());
    }

    async save(entity: ProductMappingConfiguration): Promise<ProductMappingConfiguration> {
        await this.setConfiguration(entity.category, entity);
        return entity;
    }

    async update(id: string, entity: Partial<ProductMappingConfiguration>): Promise<ProductMappingConfiguration | null> {
        const existing = await this.findById(id);
        if (!existing) {
            return null;
        }

        const updated = { ...existing, ...entity, lastUpdated: new Date() };
        await this.save(updated);
        return updated;
    }

    async delete(id: string): Promise<boolean> {
        const existed = this.mappingStorage.has(id);
        this.mappingStorage.delete(id);
        return existed;
    }

    // Additional helper methods for in-memory repository
    clearAllConfigurations(): void {
        this.mappingStorage.clear();
    }

    getConfigurationCount(): number {
        return this.mappingStorage.size;
    }

    hasConfiguration(key: string): boolean {
        return this.mappingStorage.has(key);
    }
}