import fastify from 'fastify';
import tap from 'tap';

export const redisCacheMiddlewareTests = async (): Promise<void> => {
    await tap.test('redis middleware caches serialized payload and serves parsed object responses', async (t) => {
        const cacheStore = new Map<string, string>();
        const cachedKeys: string[] = [];
        const originalRedisOn = process.env.REDIS_ON;
        process.env.REDIS_ON = 'true';

        const {
            redisGetCacheMiddleware,
            redisSetCacheMiddleware,
        } = await t.mockImport<typeof import('../redis.cache.middleware')>('../redis.cache.middleware', {
            './redis.service': {
                getCache: async (key: string) => {
                    const raw = cacheStore.get(key);
                    return raw ? JSON.parse(raw) : null;
                },
                setCache: async (key: string, value: string) => {
                    cachedKeys.push(key);
                    cacheStore.set(key, value);
                },
                getHashedKey: (url: string) => `mock-hash:${url}`,
            },
        });

        const app = fastify();
        t.teardown(async () => {
            await app.close();
            process.env.REDIS_ON = originalRedisOn;
        });

        app.addHook('preHandler', (_request, reply, done) => {
            (reply as any).locals = (reply as any).locals ?? {};
            done();
        });
        app.addHook('preHandler', redisGetCacheMiddleware as any);
        app.addHook('onSend', redisSetCacheMiddleware as any);

        let handlerInvocations = 0;
        const expectedResponse = {
            data: {
                message: 'hello redis',
                count: 0,
            },
        };

        app.get('/cache-me', async () => {
            handlerInvocations += 1;
            return {
                data: {
                    ...expectedResponse.data,
                    count: handlerInvocations,
                },
            };
        });

        const firstResponse = await app.inject({ method: 'GET', url: '/cache-me' });
        t.equal(firstResponse.statusCode, 200, 'first request should succeed');

        const firstPayloadObject = JSON.parse(firstResponse.payload);
        t.same(firstPayloadObject, {
            data: {
                ...expectedResponse.data,
                count: 1,
            },
        }, 'first request should return handler response');
        t.equal(handlerInvocations, 1, 'handler should run once for first request');

        const cacheKey = 'pas_mock-hash:/cache-me';
        t.same(cachedKeys, [cacheKey], 'setCache should store payload for generated key');
        const storedValue = cacheStore.get(cacheKey);
        t.ok(storedValue, 'cached value should exist');
        t.equal(storedValue, firstResponse.payload, 'cached value should match serialized payload');

        const secondResponse = await app.inject({ method: 'GET', url: '/cache-me' });
        t.equal(secondResponse.statusCode, 200, 'second request should succeed');
        const secondPayloadObject = JSON.parse(secondResponse.payload);

        t.equal(handlerInvocations, 1, 'handler should not be invoked again for cached request');
        t.equal(secondPayloadObject.isCachedResponse, true, 'second response should be flagged as cached');
        t.equal(secondPayloadObject.cacheKey, cacheKey, 'cached response should expose cache key');
        t.same(secondPayloadObject.data, {
            ...expectedResponse.data,
            count: 1,
        }, 'cached payload should be parsed back into expected object shape');
    });
};

export default redisCacheMiddlewareTests;
