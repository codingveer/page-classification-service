import { test } from 'tap';
import {
    __resetRedisClientForTesting,
    __setRedisClientForTesting,
    delCache,
    getCache,
    sanitizeKey,
    setCache,
} from '../redis.service';

interface FakeRedisClientState {
    store: Map<string, string>;
    lastSetKey?: string;
    lastGetKey?: string;
    lastDelKey?: string;
}

interface FakeRedisClient {
    status: string;
    state: FakeRedisClientState;
    set: (key: string, value: string, mode?: string, ttl?: number) => Promise<string>;
    get: (key: string) => Promise<string | null>;
    del: (key: string) => Promise<number>;
    reset: () => void;
}

const createFakeRedisClient = (): FakeRedisClient => {
    const state: FakeRedisClientState = {
        store: new Map<string, string>()
    };

    return {
        status: 'ready',
        state,
        async set(key: string, value: string, mode?: string, _ttl?: number): Promise<string> {
            state.lastSetKey = key;
            if (mode && mode !== 'EX') {
                throw new Error(`Unexpected mode passed to fake Redis client: ${mode}`);
            }
            state.store.set(key, value);
            return 'OK';
        },
        async get(key: string): Promise<string | null> {
            state.lastGetKey = key;
            return state.store.get(key) ?? null;
        },
        async del(key: string): Promise<number> {
            state.lastDelKey = key;
            const existed = state.store.delete(key);
            return existed ? 1 : 0;
        },
        reset(): void {
            state.store.clear();
            state.lastSetKey = undefined;
            state.lastGetKey = undefined;
            state.lastDelKey = undefined;
        }
    };
};

export const redisServiceCacheTests = async (): Promise<void> => {
    test('long pageType key is sanitized for set/get/delete cache operations', async (t) => {
        const fakeRedis = createFakeRedisClient();
        __setRedisClientForTesting(fakeRedis);
        t.teardown(() => {
            fakeRedis.reset();
            __resetRedisClientForTesting();
        });

        const longRequestPath = 'a'.repeat(400);
        const redisKey = `pas_${longRequestPath}`;
        const sanitizedKey = sanitizeKey(redisKey);

        t.ok(redisKey.length > 300, 'precondition: cache key is long enough to be hashed');
        t.equal(sanitizedKey.length, 32, 'sanitized key should be hashed to md5 length');

        const payload = { message: 'cached payload' };

        const setResult = await setCache(redisKey, JSON.stringify(payload), true);
        t.equal(setResult, 'OK', 'first request should store data in Redis');
        t.equal(fakeRedis.state.lastSetKey, sanitizedKey, 'set should use sanitized key');
        t.equal(fakeRedis.state.store.size, 1, 'sanitized key should be present in the fake Redis store');
        t.ok(fakeRedis.state.store.has(sanitizedKey), 'stored data should be associated with sanitized key');

        const cachedPayload = await getCache(redisKey);
        t.same(cachedPayload, payload, 'second request should return cached payload');
        t.equal(fakeRedis.state.lastGetKey, sanitizedKey, 'get should look up the sanitized key');

        const deletionCount = await delCache(redisKey);
        t.equal(deletionCount, 1, 'deletion should remove the cached entry');
        t.equal(fakeRedis.state.lastDelKey, sanitizedKey, 'del should target the sanitized key');
        t.equal(fakeRedis.state.store.size, 0, 'fake Redis store should be empty after deletion');

        const cacheAfterDeletion = await getCache(redisKey);
        t.equal(cacheAfterDeletion, null, 'cache should miss once the entry is deleted');
    });
};

if (process.argv[1]) {
    const directRunUrl = new URL(process.argv[1], 'file://').href;
    if (import.meta.url === directRunUrl) {
        void redisServiceCacheTests();
    }
}

