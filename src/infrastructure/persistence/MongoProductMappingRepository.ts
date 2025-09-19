import { Collection, MongoClient, Db } from 'mongodb';
import { ProductMappingRepository } from '../../domain/contracts/RepositoryContracts';
import { ProductMappingConfiguration } from '../../domain/entities/ProductCatalogEntities';
import { ProductAggregatorLogger } from '../../domain/contracts/ServiceContracts';

/**
 * MongoDB-based repository for product mapping configurations
 * Implements efficient storage and retrieval of product mappings with caching support
 */
export class MongoProductMappingRepository implements ProductMappingRepository<ProductMappingConfiguration> {
    private db?: Db;
    private collection?: Collection<ProductMappingDocument>;
    private logger: ProductAggregatorLogger;

    constructor(
        private mongoClient: MongoClient,
        private databaseName: string,
        logger: ProductAggregatorLogger
    ) {
        this.logger = logger;
    }

    /**
     * Initialize database connection and ensure indexes
     */
    async initialize(): Promise<void> {
        try {
            this.db = this.mongoClient.db(this.databaseName);
            this.collection = this.db.collection<ProductMappingDocument>('product_mappings');

            // Create indexes for optimal query performance
            await this.ensureIndexes();

            this.logger.info('MongoProductMappingRepository initialized successfully');
        } catch (error) {
            this.logger.error('Failed to initialize MongoProductMappingRepository', { error });
            throw error;
        }
    }

    /**
     * Create necessary indexes for performance optimization
     */
    private async ensureIndexes(): Promise<void> {
        if (!this.collection) {
            throw new Error('Collection not initialized');
        }

        await Promise.all([
            // Primary lookup index
            this.collection.createIndex({ category: 1 }, { unique: true }),
            // Product SKU lookup within category
            this.collection.createIndex({ 'products.sku': 1 }),
            // Version control index
            this.collection.createIndex({ version: 1 }),
            // Last updated index for cache invalidation
            this.collection.createIndex({ lastUpdated: 1 }),
            // Compound index for category + version queries
            this.collection.createIndex({ category: 1, version: 1 })
        ]);

        this.logger.info('Database indexes created successfully');
    }

    async findById(category: string): Promise<ProductMappingConfiguration | null> {
        if (!this.collection) {
            throw new Error('Repository not initialized');
        }

        try {
            const document = await this.collection.findOne({ category });

            if (!document) {
                this.logger.debug('Product mapping not found', { category });
                return null;
            }

            return this.documentToEntity(document);
        } catch (error) {
            this.logger.error('Failed to find product mapping by category', { category, error });
            throw error;
        }
    }

    async findAll(): Promise<ProductMappingConfiguration[]> {
        if (!this.collection) {
            throw new Error('Repository not initialized');
        }

        try {
            const documents = await this.collection.find({}).toArray();
            return documents.map(doc => this.documentToEntity(doc));
        } catch (error) {
            this.logger.error('Failed to find all product mappings', { error });
            throw error;
        }
    }


    async delete(category: string): Promise<boolean> {
        if (!this.collection) {
            throw new Error('Repository not initialized');
        }

        try {
            const result = await this.collection.deleteOne({ category });

            if (result.deletedCount === 0) {
                this.logger.warn('Attempted to delete non-existent product mapping', { category });
                return false;
            }

            this.logger.info('Product mapping deleted successfully', { category });
            return true;
        } catch (error) {
            this.logger.error('Failed to delete product mapping', { category, error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }

    /**
     * Find products by SKU across all categories
     */
    async findBySku(sku: string): Promise<ProductMappingConfiguration[]> {
        if (!this.collection) {
            throw new Error('Repository not initialized');
        }

        try {
            const documents = await this.collection.find({
                'products.sku': sku
            }).toArray();

            return documents.map(doc => this.documentToEntity(doc));
        } catch (error) {
            this.logger.error('Failed to find product mappings by SKU', { sku, error });
            throw error;
        }
    }

    /**
     * Get mapping statistics for monitoring
     */
    async getStats(): Promise<MappingStats> {
        if (!this.collection) {
            throw new Error('Repository not initialized');
        }

        try {
            const pipeline = [
                {
                    $project: {
                        category: 1,
                        productCount: { $size: '$products' },
                        lastUpdated: 1,
                        version: 1
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalCategories: { $sum: 1 },
                        totalProducts: { $sum: '$productCount' },
                        avgProductsPerCategory: { $avg: '$productCount' },
                        lastUpdated: { $max: '$lastUpdated' }
                    }
                }
            ];

            const [stats] = await this.collection.aggregate(pipeline).toArray();

            return {
                totalCategories: stats?.totalCategories || 0,
                totalProducts: stats?.totalProducts || 0,
                avgProductsPerCategory: Math.round(stats?.avgProductsPerCategory || 0),
                lastUpdated: stats?.lastUpdated || new Date()
            };
        } catch (error) {
            this.logger.error('Failed to get mapping statistics', { error });
            throw error;
        }
    }

    async save(entity: ProductMappingConfiguration): Promise<ProductMappingConfiguration> {
        if (!this.collection) {
            throw new Error('Repository not initialized');
        }

        try {
            const document = this.entityToDocument(entity);

            await this.collection.replaceOne(
                { category: entity.category },
                document,
                { upsert: true }
            );

            this.logger.info('Product mapping saved successfully', {
                category: entity.category,
                mappingCount: Object.keys(entity.mappings).length
            });

            return entity;
        } catch (error) {
            this.logger.error('Failed to save product mapping', {
                category: entity.category,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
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

    async getConfiguration(key: string): Promise<ProductMappingConfiguration | null> {
        return this.findById(key);
    }

    async setConfiguration(key: string, value: ProductMappingConfiguration): Promise<void> {
        await this.save(value);
    }

    async getAllConfigurations(): Promise<Record<string, ProductMappingConfiguration>> {
        const configs = await this.findAll();
        const result: Record<string, ProductMappingConfiguration> = {};
        configs.forEach(config => {
            result[config.category] = config;
        });
        return result;
    }

    validateConfiguration(config: ProductMappingConfiguration): boolean {
        return !!(config.category && config.mappings && typeof config.mappings === 'object');
    }

    /**
     * Batch insert for efficient data migration
     */
    async batchInsert(entities: ProductMappingConfiguration[]): Promise<void> {
        if (!this.collection) {
            throw new Error('Repository not initialized');
        }

        try {
            const documents = entities.map(entity => this.entityToDocument(entity));

            // Process in chunks to avoid memory issues
            const chunkSize = 100;
            for (let i = 0; i < documents.length; i += chunkSize) {
                const chunk = documents.slice(i, i + chunkSize);

                const operations = chunk.map(doc => ({
                    replaceOne: {
                        filter: { category: doc.category },
                        replacement: doc,
                        upsert: true
                    }
                }));

                await this.collection.bulkWrite(operations);
            }

            this.logger.info('Batch insert completed successfully', {
                count: entities.length
            });
        } catch (error) {
            this.logger.error('Failed to batch insert product mappings', {
                count: entities.length,
                error
            });
            throw error;
        }
    }

    /**
     * Convert database document to domain entity
     */
    private documentToEntity(document: ProductMappingDocument): ProductMappingConfiguration {
        // Convert array format back to object format for backward compatibility
        const mappings: Record<string, number> = {};
        document.products.forEach(product => {
            mappings[product.sku] = product.value;
        });

        return {
            category: document.category,
            mappings,
            version: document.version,
            lastUpdated: document.lastUpdated
        };
    }

    /**
     * Convert domain entity to database document
     */
    private entityToDocument(entity: ProductMappingConfiguration): ProductMappingDocument {
        // Convert object format to array format for better database performance
        const products = Object.entries(entity.mappings).map(([sku, value]) => ({
            sku,
            value
        }));

        return {
            category: entity.category,
            products,
            version: entity.version || '1.0.0',
            lastUpdated: entity.lastUpdated || new Date()
        };
    }
}

/**
 * MongoDB document structure optimized for queries and storage
 */
interface ProductMappingDocument {
    category: string;
    products: Array<{
        sku: string;
        value: number;
    }>;
    version: string;
    lastUpdated: Date;
}

/**
 * Mapping statistics for monitoring and optimization
 */
export interface MappingStats {
    totalCategories: number;
    totalProducts: number;
    avgProductsPerCategory: number;
    lastUpdated: Date;
}