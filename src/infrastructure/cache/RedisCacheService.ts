import { CacheService } from '../../domain/interfaces/Service';
import * as redisService from '../../utils/helpers/redis/redis.service';

export class RedisCacheService implements CacheService {
    async get<T>(key: string): Promise<T | null> {
        try {
            const value = await redisService.getCache(key);
            return value ? JSON.parse(value) : null;
        } catch (error) {
            console.error('Redis get error:', error);
            return null;
        }
    }

    async set<T>(key: string, value: T, ttl?: number): Promise<void> {
        try {
            const serialized = JSON.stringify(value);
            await redisService.setCache(key, serialized, !!ttl, ttl);
        } catch (error) {
            console.error('Redis set error:', error);
            throw error;
        }
    }

    async del(key: string): Promise<void> {
        try {
            await redisService.delCache(key);
        } catch (error) {
            console.error('Redis del error:', error);
            throw error;
        }
    }

    async clear(): Promise<void> {
        try {
            // Redis service doesn't expose flushall, so we'll skip this for now
            console.warn('Redis clear operation not implemented');
        } catch (error) {
            console.error('Redis clear error:', error);
            throw error;
        }
    }

    async exists(key: string): Promise<boolean> {
        try {
            const result = await redisService.getCache(key);
            return result !== null;
        } catch (error) {
            console.error('Redis exists error:', error);
            return false;
        }
    }

    async ttl(key: string): Promise<number> {
        try {
            // Redis service doesn't expose TTL check, return -1 for now
            return -1;
        } catch (error) {
            console.error('Redis ttl error:', error);
            return -1;
        }
    }
}