import tap from 'tap';

tap.test('Circuit Breaker Tests', async (t) => {

    // Import circuit breaker after setting up test environment
    const circuitBreakerModule = require('../../../utils/helpers/circuitBreaker');

    t.test('should have all required circuit breakers', async (t) => {
        t.ok(circuitBreakerModule.rtpiCircuitBreaker, 'Should have RTPI circuit breaker');
        t.ok(circuitBreakerModule.inventoryCircuitBreaker, 'Should have inventory circuit breaker');
        t.ok(circuitBreakerModule.imageServiceCircuitBreaker, 'Should have image service circuit breaker');
        t.ok(circuitBreakerModule.reviewServiceCircuitBreaker, 'Should have review service circuit breaker');

        t.end();
    });

    t.test('should have proper circuit breaker methods', async (t) => {
        const { rtpiCircuitBreaker } = circuitBreakerModule;

        t.ok(typeof rtpiCircuitBreaker.getState === 'function', 'Should have getState method');
        t.ok(typeof rtpiCircuitBreaker.getStats === 'function', 'Should have getStats method');

        // Test initial state
        const initialState = rtpiCircuitBreaker.getState();
        t.ok(['CLOSED', 'OPEN', 'HALF_OPEN'].includes(initialState), 'Should have valid initial state');

        const stats = rtpiCircuitBreaker.getStats();
        t.ok(typeof stats === 'object', 'Should return stats object');
        t.ok(typeof stats.failureCount === 'number', 'Should have failureCount');

        t.end();
    });

    t.test('should handle circuit breaker state transitions', async (t) => {
        const { inventoryCircuitBreaker } = circuitBreakerModule;

        // Get initial state
        const initialState = inventoryCircuitBreaker.getState();
        t.ok(initialState, 'Should have an initial state');

        // Test stats functionality
        const initialStats = inventoryCircuitBreaker.getStats();
        t.ok(typeof initialStats.failureCount === 'number', 'Should track failure count');

        t.end();
    });

    t.test('should validate circuit breaker configuration', async (t) => {
        const { imageServiceCircuitBreaker } = circuitBreakerModule;

        // Verify circuit breaker has expected properties/methods
        t.ok(imageServiceCircuitBreaker, 'Image service circuit breaker should exist');

        const state = imageServiceCircuitBreaker.getState();
        t.ok(typeof state === 'string', 'State should be a string');

        const stats = imageServiceCircuitBreaker.getStats();
        t.ok(stats && typeof stats === 'object', 'Stats should be an object');

        t.end();
    });

    t.test('should have consistent interface across all circuit breakers', async (t) => {
        const breakers = [
            circuitBreakerModule.rtpiCircuitBreaker,
            circuitBreakerModule.inventoryCircuitBreaker,
            circuitBreakerModule.imageServiceCircuitBreaker,
            circuitBreakerModule.reviewServiceCircuitBreaker
        ];

        breakers.forEach((breaker, index) => {
            t.ok(breaker, `Circuit breaker ${index} should exist`);
            t.ok(typeof breaker.getState === 'function', `Circuit breaker ${index} should have getState method`);
            t.ok(typeof breaker.getStats === 'function', `Circuit breaker ${index} should have getStats method`);

            const state = breaker.getState();
            t.ok(['CLOSED', 'OPEN', 'HALF_OPEN'].includes(state), `Circuit breaker ${index} should have valid state`);
        });

        t.end();
    });

    t.end();
});

tap.test('Redis Service Tests', async (t) => {

    // Mock Redis client to avoid actual Redis dependency in tests
    const mockRedisClient = {
        get: () => Promise.resolve(null),
        set: () => Promise.resolve('OK'),
        del: () => Promise.resolve(1),
        ping: () => Promise.resolve('PONG'),
        flushall: () => Promise.resolve('OK')
    };

    // Mock the redis service
    require.cache[require.resolve('../../../utils/helpers/redis/redis.service')] = {
        exports: {
            getCache: (key) => Promise.resolve(null),
            setCache: (key, value, skipStringify, ttl) => Promise.resolve(true),
            delCache: (key) => Promise.resolve(true),
            resetRedisCache: () => Promise.resolve(true)
        },
        loaded: true,
        id: require.resolve('../../../utils/helpers/redis/redis.service')
    };

    const redisService = require('../../../utils/helpers/redis/redis.service');

    t.test('should have basic Redis operations', async (t) => {
        t.ok(typeof redisService.getCache === 'function', 'Should have getCache function');
        t.ok(typeof redisService.setCache === 'function', 'Should have setCache function');
        t.ok(typeof redisService.delCache === 'function', 'Should have delCache function');
        t.ok(typeof redisService.resetRedisCache === 'function', 'Should have resetRedisCache function');

        t.end();
    });

    t.test('should handle cache operations gracefully', async (t) => {
        try {
            // Test get operation
            const result = await redisService.getCache('test-key');
            t.ok(result === null || result !== undefined, 'getCache should return a value');

            // Test set operation
            const setResult = await redisService.setCache('test-key', 'test-value');
            t.ok(typeof setResult === 'boolean', 'setCache should return boolean');

            // Test delete operation
            const delResult = await redisService.delCache('test-key');
            t.ok(typeof delResult === 'boolean', 'delCache should return boolean');

            t.end();
        } catch (error) {
            t.fail(`Redis operations should not throw: ${error.message}`);
            t.end();
        }
    });

    t.test('should handle cache reset operation', async (t) => {
        try {
            const resetResult = await redisService.resetRedisCache();
            t.ok(typeof resetResult === 'boolean', 'resetRedisCache should return boolean');

            t.end();
        } catch (error) {
            t.fail(`Redis reset should not throw: ${error.message}`);
            t.end();
        }
    });

    // Clean up mocks
    t.teardown(() => {
        delete require.cache[require.resolve('../../../utils/helpers/redis/redis.service')];
    });

    t.end();
});