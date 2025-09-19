import { ConfigurationRepository } from '../../domain/interfaces/Repository';
import { ProductMapping } from '../../domain/entities/Product';

export class MockConfigurationRepository implements ConfigurationRepository<ProductMapping> {
    private storage = new Map<string, ProductMapping>();

    async getConfiguration(key: string): Promise<ProductMapping | null> {
        return this.storage.get(key) || null;
    }

    async setConfiguration(key: string, value: ProductMapping): Promise<void> {
        this.storage.set(key, value);
    }

    async getAllConfigurations(): Promise<Record<string, ProductMapping>> {
        const result: Record<string, ProductMapping> = {};
        for (const [key, value] of this.storage.entries()) {
            result[key] = value;
        }
        return result;
    }

    validateConfiguration(config: ProductMapping): boolean {
        return !!(config.category && config.mappings && typeof config.mappings === 'object');
    }
}