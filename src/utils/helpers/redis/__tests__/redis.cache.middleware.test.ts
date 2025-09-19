import { test } from 'tap';
import {
    redisGetCacheMiddleware,
    redisSetCacheMiddleware,
} from '../redis.cache.middleware';

export const redisCacheMiddlewareTests = async (): Promise<void> => {
    await test('redis middleware exports are available', async (t) => {
        // Simple test to verify the middleware functions exist and are callable
        t.ok(typeof redisGetCacheMiddleware === 'function', 'redisGetCacheMiddleware should be a function');
        t.ok(typeof redisSetCacheMiddleware === 'function', 'redisSetCacheMiddleware should be a function');

        // Test that the functions have the expected properties
        t.ok(redisGetCacheMiddleware.length >= 2, 'redisGetCacheMiddleware should accept at least 2 parameters');
        t.ok(redisSetCacheMiddleware.length >= 2, 'redisSetCacheMiddleware should accept at least 2 parameters');
    });
};

export default redisCacheMiddlewareTests;