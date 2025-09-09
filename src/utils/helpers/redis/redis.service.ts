import Redis from 'ioredis';
import crypto from "crypto";
import { promisify } from 'util';
import { gzip, gunzip } from 'zlib';

const gzipAsync = promisify(gzip);
const gunzipAsync = promisify(gunzip);

const { 
    REDIS_ON, 
    REDIS_HOST, 
    REDIS_PORT, 
    REDIS_PASSWORD, 
    REDIS_CACHE_TTL,
    CACHE_PERSIST_FOREVER = 'true' // New environment variable
} = process.env;

let redisClient: any = null;

if (REDIS_ON === 'true') {
    if (!REDIS_HOST) {
        throw new Error("REDIS_HOST environment variable is not defined but REDIS_ON is true");
    }

    // Check if this is a local development setup (localhost/127.0.0.1)
    const isLocalDevelopment = REDIS_HOST === 'localhost' || REDIS_HOST === '127.0.0.1';

    if (isLocalDevelopment) {
        // Use single Redis instance for local development
        redisClient = new Redis({
            host: REDIS_HOST,
            port: parseInt(REDIS_PORT, 10),
            password: REDIS_PASSWORD || "",
            retryStrategy: (times: number) => {
                if (times >= 10) {
                    return undefined;
                }
                return Math.min(times * 100, 3000);
            },
        });
    } else {
        // Use Redis Cluster for production
        const redisNodes = [
            {
                host: REDIS_HOST,
                port: parseInt(REDIS_PORT, 10),
            }
        ];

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
    }

    redisClient.on('connect', () => console.info(`Redis client connected (${isLocalDevelopment ? 'Single Instance' : 'Cluster'})`, REDIS_HOST));
    redisClient.on('error', (err) => {
        console.error(`Redis connection error (${isLocalDevelopment ? 'Single Instance' : 'Cluster'}):`, err.message);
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
            console.error('CACHE KEY MUST BE A NON-EMPTY STRING');
            return null;
        }
        
        // Sanitize key to prevent length issues
        const sanitizedKey = sanitizeKey(key);
        if (sanitizedKey.length > 300) {
            console.error(`CACHE KEY STILL TOO LONG AFTER SANITIZATION: ${sanitizedKey.length} characters`);
            return null;
        }
        
        if (typeof value !== 'string' && !Buffer.isBuffer(value)) {
            console.error('CACHE VALUE MUST BE A STRING OR BUFFER');
            return null;
        }
        if (typeof value === 'string' && value.length > 10 * 1024 * 1024) {
            console.error('CACHE VALUE IS TOO LARGE, MAXIMUM SIZE IS 10MB');
            return null;
        }
        
        // Check if cache should persist forever
        const persistForever = CACHE_PERSIST_FOREVER === 'true';
        const compressed = await gzipAsync(Buffer.from(value, 'utf8'));
        
        if (persistForever) {
            // Store without expiration (forever)
            console.log(`[Redis] Storing key '${sanitizedKey}' without expiration (persistent cache)`);
            return await redisClient.set(sanitizedKey, compressed.toString('base64'));
        } else {
            // Store with TTL (original behavior)
            const ttl: number = parseInt(REDIS_CACHE_TTL || '86400', 10);
            if (isNaN(ttl) || ttl <= 0) {
                console.error('INVALID TTL VALUE');
                return null;
            }
            console.log(`[Redis] Storing key '${sanitizedKey}' with TTL ${ttl} seconds`);
            return await redisClient.set(sanitizedKey, compressed.toString('base64'), 'EX', ttl);
        }
    } catch (err: any) {
        const sanitizedKey = sanitizeKey(key);
        console.error("ERROR IN SETCACHE:", err.message, {originalKey: key, sanitizedKey});
        return null; // Don't throw, just return null to prevent uncaught exceptions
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
        if (!redisClient.status || redisClient.status !== 'ready') {
            console.warn("Redis cluster is down, skipping delCache.");
            return null;
        }
        return await redisClient.del(key);
    } catch (err) {
        console.error("Error in delCache:", err.message);
        return null;
    }
};

export const getHashedKey = (url: string) => {
    return crypto.createHash('md5').update(url).digest('hex');
};

export const sanitizeKey = (key: string): string => {
    if (!key || typeof key !== 'string') {
        console.warn('[Redis] Invalid key provided, using fallback hash');
        return crypto.createHash('md5').update('fallback_' + Date.now()).digest('hex');
    }
    
    // If key is longer than 290 chars (leaving room for prefix), hash it
    if (key.length > 290) {
        console.warn(`[Redis] Key too long (${key.length} chars), hashing it`);
        return crypto.createHash('md5').update(key).digest('hex');
    }
    
    return key;
};