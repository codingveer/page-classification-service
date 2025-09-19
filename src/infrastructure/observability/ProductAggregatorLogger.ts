/**
 * Product Aggregator Logger
 * Provides structured logging specifically for product catalog aggregation operations
 * Implements ProductAggregatorLogger interface with Winston as the backing logger
 */

import { ProductAggregatorLogger as IProductAggregatorLogger } from '../../domain/contracts/ServiceContracts';
import Logger from '../../utils/shared/core/Logger';

export class ProductAggregatorLogger implements IProductAggregatorLogger {
    private readonly logContext = 'ProductAggregator';

    debug(message: string, meta?: Record<string, any>): void {
        Logger.debug(this.formatMessage(message), this.enrichMetadata(meta));
    }

    info(message: string, meta?: Record<string, any>): void {
        Logger.info(this.formatMessage(message), this.enrichMetadata(meta));
    }

    warn(message: string, meta?: Record<string, any>): void {
        Logger.warn(this.formatMessage(message), this.enrichMetadata(meta));
    }

    error(message: string, error?: Error, meta?: Record<string, any>): void {
        const enrichedMeta = this.enrichMetadata({
            ...meta,
            error: error ? {
                name: error.name,
                message: error.message,
                stack: error.stack
            } : undefined
        });
        Logger.error(this.formatMessage(message), enrichedMeta);
    }

    performance(message: string, duration: number, meta?: Record<string, any>): void {
        this.info(this.formatMessage(message), this.enrichMetadata({
            ...meta,
            duration,
            type: 'performance',
            category: 'product_catalog_performance'
        }));
    }

    private formatMessage(message: string): string {
        return `[${this.logContext}] ${message}`;
    }

    private enrichMetadata(meta?: Record<string, any>): Record<string, any> {
        return {
            context: this.logContext,
            timestamp: new Date().toISOString(),
            ...meta
        };
    }
}