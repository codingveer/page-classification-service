/**
 * Redis-based Product Cache Service
 * Provides caching functionality specifically for product catalog aggregation
 * Implements ProductCacheService interface with Redis as the backing store
 */

import { ProductCacheService } from '../../domain/contracts/ServiceContracts';
import * as redisService from '../../utils/helpers/redis/redis.service';

export class RedisProductCacheService implements ProductCacheService {
    private readonly keyPrefix = 'product_catalog:';

    async get<T>(key: string): Promise<T | null> {
        const prefixedKey = this.getPrefixedKey(key);
        try {
            const value = await redisService.getCache(prefixedKey);
            return value ? JSON.parse(value) : null;
        } catch (error) {
            console.error('Redis product cache get error:', error);
            return null;
        }
    }

    async set<T>(key: string, value: T, ttl?: number): Promise<void> {
        const prefixedKey = this.getPrefixedKey(key);
        try {
            const serialized = JSON.stringify(value);
            await redisService.setCache(prefixedKey, serialized, !!ttl, ttl);
        } catch (error) {
            console.error('Redis product cache set error:', error);
            throw error;
        }
    }

    async del(key: string): Promise<void> {
        const prefixedKey = this.getPrefixedKey(key);
        try {
            await redisService.delCache(prefixedKey);
        } catch (error) {
            console.error('Redis product cache delete error:', error);
            throw error;
        }
    }

    async delete(key: string): Promise<void> {
        return this.del(key);
    }

    async clear(): Promise<void> {
        try {
            // Note: Redis service doesn't expose flushall, pattern-based deletion would be needed
            console.warn('Redis product cache clear operation not fully implemented - requires pattern deletion');
        } catch (error) {
            console.error('Redis product cache clear error:', error);
            throw error;
        }
    }

    async exists(key: string): Promise<boolean> {
        const prefixedKey = this.getPrefixedKey(key);
        try {
            const result = await redisService.getCache(prefixedKey);
            return result !== null;
        } catch (error) {
            console.error('Redis product cache exists error:', error);
            return false;
        }
    }

    async ttl(key: string): Promise<number> {
        try {
            // Note: Redis service doesn't expose TTL check functionality
            return -1;
        } catch (error) {
            console.error('Redis product cache TTL error:', error);
            return -1;
        }
    }

    private getPrefixedKey(key: string): string {
        return `${this.keyPrefix}${key}`;
    }
}