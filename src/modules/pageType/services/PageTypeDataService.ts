import { getPageTypeModel } from "../../../database/models/index";
import { ProductAggregatorLogger } from '../../../domain/contracts/ServiceContracts';
import { GroupedPageTypeData, IndexedPageTypeData, PageTypeItem } from '../types/PageTypeInterfaces';

/**
 * Data access service for PageType entities
 * Handles database operations and data transformation
 */
export class PageTypeDataService {
    constructor(private logger: ProductAggregatorLogger) {}

    /**
     * Fetch all PageType data from database
     */
    async fetchAllFromDatabase(): Promise<GroupedPageTypeData> {
        this.logger.info('Fetching all PageType data from database');

        try {
            const PageTypeModel = getPageTypeModel() as any;
            if (!PageTypeModel) {
                throw new Error('PageTypeModel not available - check database connection');
            }

            // Use MongoDB/Mongoose syntax (original implementation)
            const records = await PageTypeModel.find({}).lean() as unknown as PageTypeItem[];

            this.logger.info('PageType data fetched successfully', {
                totalRecords: records.length
            });

            return this.groupByType(records);

        } catch (error) {
            this.logger.error('Failed to fetch PageType data from database', { error: error instanceof Error ? error.message : 'Unknown error' });
            throw new Error(`Database fetch failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Fetch PageType data for specific type
     */
    async fetchByType(type: string): Promise<PageTypeItem[]> {
        this.logger.debug('Fetching PageType data by type', { type });

        try {
            const PageTypeModel = getPageTypeModel() as any;
            const records = await PageTypeModel.find({ type }).lean() as unknown as PageTypeItem[];

            this.logger.debug('PageType data fetched by type', {
                type,
                count: records.length
            });

            return records;

        } catch (error) {
            this.logger.error('Failed to fetch PageType data by type', { type, error: error instanceof Error ? error.message : 'Unknown error' });
            throw new Error(`Database fetch failed for type ${type}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Fetch single PageType item by key and type
     */
    async fetchByKey(type: string, key: string): Promise<PageTypeItem | null> {
        this.logger.debug('Fetching PageType data by key', { type, key });

        try {
            const PageTypeModel = getPageTypeModel() as any;
            const record = await PageTypeModel.findOne({ type, key }).lean() as unknown as PageTypeItem;

            if (record) {
                this.logger.debug('PageType item found', { type, key });
                return record;
            } else {
                this.logger.debug('PageType item not found', { type, key });
                return null;
            }

        } catch (error) {
            this.logger.error('Failed to fetch PageType data by key', { type, key, error: error instanceof Error ? error.message : 'Unknown error' });
            throw new Error(`Database fetch failed for ${type}:${key}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Get database statistics
     */
    async getDatabaseStats(): Promise<DatabaseStats> {
        this.logger.debug('Fetching PageType database statistics');

        try {
            const PageTypeModel = getPageTypeModel() as any;

            // Get total count
            const totalCount = await PageTypeModel.countDocuments();

            // Get count by type using MongoDB aggregation
            const typeCountsRaw = await PageTypeModel.aggregate([
                {
                    $group: {
                        _id: '$type',
                        count: { $sum: 1 }
                    }
                }
            ]);

            const typeCounts: { [type: string]: number } = {};
            typeCountsRaw.forEach((item: any) => {
                typeCounts[item._id] = item.count;
            });

            const stats: DatabaseStats = {
                totalRecords: totalCount,
                typeBreakdown: typeCounts,
                availableTypes: Object.keys(typeCounts)
            };

            this.logger.info('PageType database statistics', stats);
            return stats;

        } catch (error) {
            this.logger.error('Failed to get PageType database statistics', { error: error instanceof Error ? error.message : 'Unknown error' });
            throw new Error(`Database stats failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Search PageType data with filters (simplified for MongoDB)
     */
    async search(searchParams: PageTypeSearchParams): Promise<PageTypeSearchResult> {
        this.logger.debug('Searching PageType data', searchParams);

        try {
            const PageTypeModel = getPageTypeModel() as any;
            const queryFilter: any = {};

            // Apply filters
            if (searchParams.type) {
                queryFilter.type = searchParams.type;
            }

            if (searchParams.value) {
                queryFilter.value = new RegExp(searchParams.value, 'i'); // Case-insensitive regex
            }

            if (searchParams.key) {
                queryFilter.key = new RegExp(searchParams.key, 'i');
            }

            if (searchParams.make_id) {
                queryFilter.make_id = searchParams.make_id;
            }

            // Execute search with pagination
            const page = searchParams.page || 1;
            const limit = searchParams.limit || 50;
            const skip = (page - 1) * limit;

            const [items, total] = await Promise.all([
                PageTypeModel.find(queryFilter).skip(skip).limit(limit).lean(),
                PageTypeModel.countDocuments(queryFilter)
            ]);

            const result: PageTypeSearchResult = {
                items: items as PageTypeItem[],
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            };

            this.logger.debug('PageType search completed', {
                ...searchParams,
                resultCount: result.items.length,
                total: result.total
            });

            return result;

        } catch (error) {
            this.logger.error('Failed to search PageType data', { searchParams, error: error instanceof Error ? error.message : 'Unknown error' });
            throw new Error(`Database search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Validate database connection and model
     */
    async validateDatabase(): Promise<ValidationResult> {
        try {
            const PageTypeModel = getPageTypeModel() as any;

            // Test basic query
            await PageTypeModel.findOne();

            // Check if collection has data
            const count = await PageTypeModel.countDocuments();

            const result: ValidationResult = {
                isValid: true,
                hasData: count > 0,
                recordCount: count,
                errors: []
            };

            this.logger.info('Database validation successful', result);
            return result;

        } catch (error) {
            const result: ValidationResult = {
                isValid: false,
                hasData: false,
                recordCount: 0,
                errors: [error instanceof Error ? error.message : 'Unknown database error']
            };

            this.logger.error('Database validation failed', result);
            return result;
        }
    }

    /**
     * Group records by type
     */
    private groupByType(records: any[]): GroupedPageTypeData {
        const grouped: GroupedPageTypeData = {};

        records.forEach(record => {
            const type = record.type;
            if (!grouped[type]) {
                grouped[type] = [];
            }
            grouped[type].push(record as PageTypeItem);
        });

        const stats = Object.entries(grouped).map(([type, items]) => ({
            type,
            count: items.length
        }));

        this.logger.debug('Data grouped by type', { stats });

        return grouped;
    }

    /**
     * Transform grouped data to indexed format
     */
    transformToIndexed(groupedData: GroupedPageTypeData): { [type: string]: IndexedPageTypeData } {
        const indexed: { [type: string]: IndexedPageTypeData } = {};

        for (const [type, items] of Object.entries(groupedData)) {
            indexed[type] = {};
            items.forEach(item => {
                indexed[type][item.key] = item;
            });
        }

        this.logger.debug('Data transformed to indexed format', {
            typeCount: Object.keys(indexed).length
        });

        return indexed;
    }

    /**
     * Static method: Fetch all PageType data from database
     */
    static async fetchAllPageTypes(): Promise<{ data: PageTypeItem[]; totalCount: number; queryTime: number }> {
        const instance = new PageTypeDataService(console as any); // Temporary logger
        const result = await instance.fetchAllFromDatabase();
        const data = Object.values(result).flat();
        return {
            data,
            totalCount: data.length,
            queryTime: 0 // Would need to be measured in fetchAllFromDatabase
        };
    }

    /**
     * Static method: Validate PageType data integrity
     */
    static validatePageTypeData(data: PageTypeItem[]): {
        isValid: boolean;
        errors: string[];
        summary: {
            totalRecords: number;
            uniqueTypes: number;
            uniqueKeys: number;
            duplicateKeys: string[];
        };
    } {
        const errors: string[] = [];
        const uniqueTypes = new Set<string>();
        const keyOccurrences = new Map<string, number>();
        const duplicateKeys: string[] = [];

        data.forEach((item, index) => {
            if (!item.id) errors.push(`Record ${index}: Missing id`);
            if (!item.value) errors.push(`Record ${index}: Missing value`);
            if (!item.type) errors.push(`Record ${index}: Missing type`);
            if (!item.key) errors.push(`Record ${index}: Missing key`);

            if (item.type) uniqueTypes.add(item.type);
            if (item.key) {
                const count = keyOccurrences.get(item.key) || 0;
                keyOccurrences.set(item.key, count + 1);
                if (count === 1) duplicateKeys.push(item.key);
            }
        });

        return {
            isValid: errors.length === 0,
            errors,
            summary: {
                totalRecords: data.length,
                uniqueTypes: uniqueTypes.size,
                uniqueKeys: keyOccurrences.size,
                duplicateKeys
            }
        };
    }

    /**
     * Static method: Transform flat data to grouped format
     */
    static transformToGroupedData(data: PageTypeItem[]): GroupedPageTypeData {
        const grouped: GroupedPageTypeData = {};
        data.forEach(item => {
            if (!grouped[item.type]) {
                grouped[item.type] = [];
            }
            grouped[item.type].push(item);
        });
        return grouped;
    }

    /**
     * Static method: Transform grouped data to indexed format
     */
    static transformToIndexedData(groupedData: GroupedPageTypeData): { [type: string]: IndexedPageTypeData } {
        const indexed: { [type: string]: IndexedPageTypeData } = {};
        Object.entries(groupedData).forEach(([type, items]) => {
            indexed[type] = {};
            items.forEach(item => {
                indexed[type][item.key] = item;
            });
        });
        return indexed;
    }

    /**
     * Static method: Get data statistics
     */
    static getDataStatistics(data: PageTypeItem[]): {
        totalRecords: number;
        typeBreakdown: Record<string, number>;
        makeBreakdown: Record<string, number>;
        averageValueLength: number;
        emptyValues: number;
    } {
        const typeBreakdown: Record<string, number> = {};
        const makeBreakdown: Record<string, number> = {};
        let totalValueLength = 0;
        let emptyValues = 0;

        data.forEach(item => {
            typeBreakdown[item.type] = (typeBreakdown[item.type] || 0) + 1;
            if (item.make_id) {
                const makeKey = `make_${item.make_id}`;
                makeBreakdown[makeKey] = (makeBreakdown[makeKey] || 0) + 1;
            }
            if (item.value && item.value.trim()) {
                totalValueLength += item.value.length;
            } else {
                emptyValues++;
            }
        });

        return {
            totalRecords: data.length,
            typeBreakdown,
            makeBreakdown,
            averageValueLength: data.length > 0 ? Math.round(totalValueLength / data.length) : 0,
            emptyValues
        };
    }

    /**
     * Get data freshness information
     */
    async getDataFreshness(): Promise<DataFreshness> {
        try {
            const PageTypeModel = getPageTypeModel() as any;

            // Most databases don't have built-in last modified tracking
            // This is a simplified version - in production you might have audit tables
            const stats = await this.getDatabaseStats();

            return {
                lastModified: new Date(), // Placeholder - implement based on your audit strategy
                recordCount: stats.totalRecords,
                isStale: false, // Implement staleness detection logic
                cacheRecommendation: stats.totalRecords > 10000 ? 'aggressive' : 'moderate'
            };

        } catch (error) {
            this.logger.error('Failed to get data freshness', { error: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
    }
}

/**
 * Type definitions for data service
 */
export interface DatabaseStats {
    totalRecords: number;
    typeBreakdown: { [type: string]: number };
    availableTypes: string[];
}

export interface PageTypeSearchParams {
    type?: string;
    value?: string;
    key?: string;
    make_id?: number;
    page?: number;
    limit?: number;
}

export interface PageTypeSearchResult {
    items: PageTypeItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface ValidationResult {
    isValid: boolean;
    hasData: boolean;
    recordCount: number;
    errors: string[];
}

export interface DataFreshness {
    lastModified: Date;
    recordCount: number;
    isStale: boolean;
    cacheRecommendation: 'aggressive' | 'moderate' | 'minimal';
}