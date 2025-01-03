import Redis from 'ioredis';
import crypto from "crypto";

const { REDIS_HOST, REDIS_PORT, REDIS_PASSWORD, REDIS_CACHE_TTL } = process.env;

const redisConfig = {
    host: REDIS_HOST,
    port: parseInt(REDIS_PORT, 10),
    password: REDIS_PASSWORD || "",
    retryStrategy: (times: number) => {
        // retryStrategy expects 'times' to be a number representing retry attempts

        // Define the backoff strategy based on retry attempts
        if (times >= 10) {
            // End reconnecting after 10 attempts
            return undefined;
        }

        // Reconnect after a backoff time (exponentially growing)
        return Math.min(times * 100, 3000);
    },
};

// Create and connect a single Redis client using ioredis
export const redisClient = new Redis(redisConfig);

redisClient.on('connect', () => console.info('Redis client connected', REDIS_HOST));
redisClient.on('error', (err) => {
    console.error("Redis connection error:", err.message, REDIS_HOST);
});

export const setCache = async (key: string, value: string) => {
    try {
        if (!redisClient.status || redisClient.status !== 'ready') {
            console.warn("Redis is down, skipping setCache.");
            return null;
        }

        if (typeof key !== 'string' || key.trim().length === 0) {
            throw new Error('CACHE KEY MUST BE A NON-EMPTY STRING');
        }

        if (key.length > 300) {
            throw new Error('CACHE KEY IS TOO LONG, MAXIMUM LENGTH IS 300 CHARACTERS');
        }

        if (typeof value !== 'string' && !Buffer.isBuffer(value)) {
            throw new Error('CACHE VALUE MUST BE A STRING OR BUFFER');
        }

        if (typeof value === 'string' && value.length > 500 * 1024) {  // 500 KB LIMIT
            throw new Error('CACHE VALUE IS TOO LARGE, MAXIMUM SIZE IS 500KB');
        }

        const ttl: number = parseInt(REDIS_CACHE_TTL || '86400', 10);
        if (isNaN(ttl) || ttl <= 0) {
            throw new Error('INVALID TTL VALUE');
        }

        return await redisClient.set(key, value, 'EX', ttl);
    } catch (err) {
        console.error("ERROR IN SETCACHE:", err.message);
        throw err;
    }
};

export const getCache = async (key: string) => {
    try {
        if (!redisClient.status || redisClient.status !== 'ready') {
            console.warn("Redis is down, skipping getCache.");
            return null;
        }

        const data = await redisClient.get(key);
        return data ? JSON.parse(data) : null;
    } catch (err) {
        console.error("Error in getCache:", err.message);
        return null;
    }
};

const hashSecret = process.env.HASH_SECRET || "LOCAL_HASH_SECRET";

export const getHashedKey = (str: string) => {
    const hmac = crypto.createHmac("sha256", hashSecret);
    return hmac.update(str).digest("hex");
};
