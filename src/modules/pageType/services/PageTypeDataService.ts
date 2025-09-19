import { getPageTypeModel } from "../../../database/models/index";
import { ProductAggregatorLogger } from '../../../domain/contracts/ServiceContracts';
import { GroupedPageTypeData, IndexedPageTypeData, PageTypeItem } from './PageTypeCacheService';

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
            const records = await PageTypeModel.findAll({
                attributes: ['id', 'value', 'type', 'key', 'make_key', 'make_id', 'cylinder', 'liter'],
                raw: true
            });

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
            const records = await PageTypeModel.findAll({
                where: { type },
                attributes: ['id', 'value', 'type', 'key', 'make_key', 'make_id', 'cylinder', 'liter'],
                raw: true
            });

            this.logger.debug('PageType data fetched by type', {
                type,
                count: records.length
            });

            return records as PageTypeItem[];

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
            const record = await PageTypeModel.findOne({
                where: { type, key },
                attributes: ['id', 'value', 'type', 'key', 'make_key', 'make_id', 'cylinder', 'liter'],
                raw: true
            });

            if (record) {
                this.logger.debug('PageType item found', { type, key });
                return record as PageTypeItem;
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
            const totalCount = await PageTypeModel.count();

            // Get count by type
            const typeCountsRaw = await PageTypeModel.findAll({
                attributes: [
                    'type',
                    [PageTypeModel.sequelize?.fn('COUNT', PageTypeModel.sequelize?.col('id')), 'count']
                ],
                group: ['type'],
                raw: true
            });

            const typeCounts: { [type: string]: number } = {};
            typeCountsRaw.forEach((item: any) => {
                typeCounts[item.type] = parseInt(item.count, 10);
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
     * Search PageType data with filters
     */
    async search(searchParams: PageTypeSearchParams): Promise<PageTypeSearchResult> {
        this.logger.debug('Searching PageType data', searchParams);

        try {
            const PageTypeModel = getPageTypeModel() as any;
            const whereClause: any = {};

            // Apply filters
            if (searchParams.type) {
                whereClause.type = searchParams.type;
            }

            if (searchParams.value) {
                whereClause.value = {
                    [(PageTypeModel.sequelize?.Op?.iLike || 'iLike') as any]: `%${searchParams.value}%`
                };
            }

            if (searchParams.key) {
                whereClause.key = {
                    [(PageTypeModel.sequelize?.Op?.iLike || 'iLike') as any]: `%${searchParams.key}%`
                };
            }

            if (searchParams.make_id) {
                whereClause.make_id = searchParams.make_id;
            }

            // Execute search with pagination
            const offset = ((searchParams.page || 1) - 1) * (searchParams.limit || 50);
            const limit = searchParams.limit || 50;

            const { count, rows } = await PageTypeModel.findAndCountAll({
                where: whereClause,
                attributes: ['id', 'value', 'type', 'key', 'make_key', 'make_id', 'cylinder', 'liter'],
                offset,
                limit,
                raw: true
            });

            const result: PageTypeSearchResult = {
                items: rows as PageTypeItem[],
                total: count,
                page: searchParams.page || 1,
                limit: searchParams.limit || 50,
                totalPages: Math.ceil(count / (searchParams.limit || 50))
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
            await PageTypeModel.findOne({ limit: 1 });

            // Check if table has data
            const count = await PageTypeModel.count();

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