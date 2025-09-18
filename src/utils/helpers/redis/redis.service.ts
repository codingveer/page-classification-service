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
    CACHE_PERSIST_FOREVER = 'true', // New environment variable
    REQUEST_CACHE_TTL = '3600' // TTL for request-level caching (1 hour default)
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
        // Auto-detect cluster vs single instance for staging/production
        const hosts = REDIS_HOST.split(',').map(h => h.trim());
        const hasMultipleNodes = hosts.length > 1;
        const forceClusterMode = process.env.REDIS_FORCE_CLUSTER_MODE === 'true';
        const useCluster = hasMultipleNodes || forceClusterMode;

        if (useCluster) {
            // Use Redis Cluster for multiple nodes or when explicitly forced
            const redisNodes = hosts.map(host => ({
                host: host,
                port: parseInt(REDIS_PORT, 10),
            }));

            redisClient = new Redis.Cluster(redisNodes, {
                redisOptions: {
                    password: REDIS_PASSWORD || "",
                    maxRetriesPerRequest: 3,
                },
                clusterRetryStrategy: (times: number) => {
                    if (times >= 10) {
                        return undefined;
                    }
                    return Math.min(times * 100, 3000);
                },
            });
            // Use structured logging instead of console.log for better performance
            process.env.NODE_ENV !== 'production' && console.log(`Redis Cluster initialized with ${redisNodes.length} nodes`);
        } else {
            // Use single Redis instance for staging or single-node production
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
                maxRetriesPerRequest: 3,
            });
            process.env.NODE_ENV !== 'production' && console.log(`Redis single instance initialized: ${REDIS_HOST}:${REDIS_PORT}`);
        }
    }

    redisClient.on('error', (err) => {
        const connectionType = isLocalDevelopment ? 'Local Dev' :
            (redisClient.constructor.name === 'Cluster') ? 'Cluster' : 'Single Instance';
        console.error(`Redis connection error (${connectionType}):`, err.message);
    });
}

export const sanitizeKey = (key: string): string => {
    if (!key || typeof key !== 'string') {
        const randomFallback = crypto.randomBytes(16).toString('hex');
        return crypto.createHash('md5').update('fallback_' + randomFallback).digest('hex');
    }

    // If key is longer than 290 chars (leaving room for prefix), hash it
    if (key.length > 290) {
        return crypto.createHash('md5').update(key).digest('hex');
    }

    return key;
};

const getValidatedCacheKey = (key: string): string | null => {
    if (typeof key !== 'string' || key.trim().length === 0) {
        console.error('CACHE KEY MUST BE A NON-EMPTY STRING');
        return null;
    }

    const sanitizedKey = sanitizeKey(key);
    if (sanitizedKey.length > 300) {
        console.error(`CACHE KEY STILL TOO LONG AFTER SANITIZATION: ${sanitizedKey.length} characters`);
        return null;
    }

    return sanitizedKey;
};

export const setCache = async (key: string, value: string, shouldSetTTL?: boolean, customTTL?: number, isPreSanitized?: boolean) => {
    if (!redisClient) return null;
    let sanitizedKey: string | null = null;
    try {
        if (!redisClient.status || (redisClient.status !== 'ready' && redisClient.status !== 'connecting')) {
            console.warn('Redis client not ready for setCache operation');
            return null;
        }
        // Skip sanitization if key is already pre-sanitized (from middleware)
        sanitizedKey = isPreSanitized ? key : getValidatedCacheKey(key);
        if (!sanitizedKey) return null;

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

        // Enhanced compression strategy: compress if value is larger than 512 bytes
        const shouldCompress = Buffer.byteLength(value, 'utf8') > 512;
        let finalValue = value;
        let compressionFlag = '';

        if (shouldCompress) {
            try {
                const compressed = await gzipAsync(Buffer.from(value, 'utf8'));
                const compressionRatio = compressed.length / Buffer.byteLength(value, 'utf8');

                // Only use compression if it reduces size by at least 20%
                if (compressionRatio < 0.8) {
                    finalValue = compressed.toString('base64');
                    compressionFlag = 'gzip:';
                }
            } catch (compressionError) {
                console.warn('Redis compression failed, storing uncompressed:', compressionError.message);
            }
        }

        // Add compression flag prefix to identify compressed values
        finalValue = compressionFlag + finalValue;

        if (persistForever && !shouldSetTTL) {
            // Store without expiration (forever)
            // Storing key without expiration (persistent cache)
            return await redisClient.set(sanitizedKey, finalValue);
        } else {
            // Store with TTL (original behavior)
            let ttl: number;
            if (customTTL) {
                ttl = customTTL;
            } else if (shouldSetTTL) {
                // Use request-level cache TTL for pas_* keys
                ttl = parseInt(REQUEST_CACHE_TTL || '3600', 10);
            } else {
                // Use default cache TTL for pageType preload cache
                ttl = parseInt(REDIS_CACHE_TTL || '86400', 10);
            }
            
            if (isNaN(ttl) || ttl <= 0) {
                console.error('INVALID TTL VALUE');
                return null;
            }
            // Storing key with TTL
            return await redisClient.set(sanitizedKey, finalValue, 'EX', ttl);
        }
    } catch (err: any) {
        const safeKey = sanitizedKey ?? sanitizeKey(key);
        console.error("ERROR IN SETCACHE:", err.message, `originalKey: ${key}, sanitizedKey: ${safeKey}`);
        return null; // Don't throw, just return null to prevent uncaught exceptions
    }
};

export const getCache = async (key: string, isPreSanitized?: boolean) => {
    if (!redisClient) return null;
    let sanitizedKey: string | null = null;
    try {
        if (!redisClient.status || (redisClient.status !== 'ready' && redisClient.status !== 'connecting')) {
            return null;
        }
        // Skip sanitization if key is already pre-sanitized (from middleware)
        sanitizedKey = isPreSanitized ? key : getValidatedCacheKey(key);
        if (!sanitizedKey) return null;
        const data = await redisClient.get(sanitizedKey);
        if (!data) return null;

        // Enhanced decompression with prefix detection
        try {
            if (data.startsWith('gzip:')) {
                // Remove compression flag and decompress
                const compressedData = data.substring(5);
                const decompressed = await gunzipAsync(Buffer.from(compressedData, 'base64'));
                return JSON.parse(decompressed.toString());
            } else {
                // Try legacy decompression for backward compatibility
                try {
                    const decompressed = await gunzipAsync(Buffer.from(data, 'base64'));
                    return JSON.parse(decompressed.toString());
                } catch {
                    // Data is not compressed, parse directly
                    return JSON.parse(data);
                }
            }
        } catch (parseError) {
            console.warn('Failed to parse Redis data:', parseError.message);
            return null;
        }
    } catch (err: any) {
        const safeKey = sanitizedKey ?? sanitizeKey(key);
        console.error("Error in getCache:", err.message, `originalKey: ${key}`, `sanitizedKey: ${safeKey}`);
        return null;
    }
};

export const delCache = async (key: string) => {
    if (!redisClient) return null;
    let sanitizedKey: string | null = null;
    try {
        if (!redisClient.status || (redisClient.status !== 'ready' && redisClient.status !== 'connecting')) {
            return null;
        }
        sanitizedKey = getValidatedCacheKey(key);
        if (!sanitizedKey) return null;
        return await redisClient.del(sanitizedKey);
    } catch (err: any) {
        const safeKey = sanitizedKey ?? sanitizeKey(key);
        console.error("Error in delCache:", err.message, `originalKey: ${key}`, `sanitizedKey: ${safeKey}`);
        return null;
    }
};

export const getHashedKey = (url: string) => {
    return crypto.createHash('md5').update(url).digest('hex');
};

export const __setRedisClientForTesting = (client: any): void => {
    redisClient = client;
};

export const __resetRedisClientForTesting = (): void => {
    redisClient = null;
};
