import Redis from 'ioredis';
import crypto from "crypto";
import { promisify } from 'util';
import { gzip, gunzip } from 'zlib';

const gzipAsync = promisify(gzip);
const gunzipAsync = promisify(gunzip);

const { REDIS_ON, REDIS_HOST, REDIS_PORT, REDIS_PASSWORD, REDIS_CACHE_TTL } = process.env;

let redisClient: any = null;

if (REDIS_ON === 'true') {
    if (!REDIS_HOST) {
        throw new Error("REDIS_HOST environment variable is not defined but REDIS_ON is true");
    }

    // export const redisClient = new Redis({
    //     host: REDIS_HOST,
    //     port: parseInt(REDIS_PORT, 10),
    //     password: REDIS_PASSWORD || "",  // Optional if you use a password
    //     // Optionally, add other settings like `db` if needed:
    //     // db: 0,  // Specify the database number (default is 0)
    //     retryStrategy: (times: number) => {
    //         // End reconnecting after 10 attempts
    //         if (times >= 10) {
    //             return undefined;
    //         }
    //         // Reconnect after a backoff time (exponentially growing)
    //         return Math.min(times * 100, 3000);
    //     },
    // });

    const redisNodes = [
        {
            host: REDIS_HOST,
            port: parseInt(REDIS_PORT, 10),
        }
    ];

    // Create and connect a Redis Cluster client
    redisClient = new Redis.Cluster(redisNodes, {
        redisOptions: {
            password: REDIS_PASSWORD || "",
        },
        clusterRetryStrategy: (times: number) => {
            if (times >= 10) {
                return undefined;
            }
            return Math.min(times * 100, 3000);
        },
    });

    redisClient.on('connect', () => console.info('Redis client connected', REDIS_HOST));
    redisClient.on('error', (err) => {
        console.error("Redis cluster connection error:", err.message);
    });
}

export const setCache = async (key: string, value: string) => {
    if (!redisClient) return null;
    try {
        if (!redisClient.status || redisClient.status !== 'ready') {
            console.warn("Redis cluster is down, skipping setCache.");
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
        if (typeof value === 'string' && value.length > 500 * 1024) {
            throw new Error('CACHE VALUE IS TOO LARGE, MAXIMUM SIZE IS 500KB');
        }
        const ttl: number = parseInt(REDIS_CACHE_TTL || '86400', 10);
        if (isNaN(ttl) || ttl <= 0) {
            throw new Error('INVALID TTL VALUE');
        }
        const compressed = await gzipAsync(Buffer.from(value, 'utf8'));
        return await redisClient.set(key, compressed.toString('base64'), 'EX', ttl);
    } catch (err) {
        console.error("ERROR IN SETCACHE:", err.message, {key});
        throw err;
    }
};

export const getCache = async (key: string) => {
    if (!redisClient) return null;
    try {
        if (!redisClient.status || redisClient.status !== 'ready') {
            console.warn("Redis cluster is down, skipping getCache.");
            return null;
        }
        const data = await redisClient.get(key);
        if (!data) return null;
        const decompressed = await gunzipAsync(Buffer.from(data, 'base64'));
        return decompressed ? JSON.parse(decompressed.toString()) : null;
    } catch (err) {
        console.error("Error in getCache:", err.message);
        return null;
    }
};

export const delCache = async (key) => {
    if (!redisClient) return null;
    try {
        return await redisClient.del(key);
    } catch (err) {
        console.error("Error in delCache:", err);
        return null;
    }
};

const hashSecret = process.env.HASH_SECRET || "LOCAL_HASH_SECRET";

export const getHashedKey = (str: string) => {
    const hmac = crypto.createHmac("sha256", hashSecret);
    return hmac.update(str).digest("hex");
};
