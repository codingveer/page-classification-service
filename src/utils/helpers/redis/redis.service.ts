import Redis from 'ioredis';
import crypto from "crypto";

const { REDIS_HOSTS, REDIS_PASSWORD, REDIS_CACHE_TTL } = process.env;

// Parse Redis cluster nodes from environment variable
if (!REDIS_HOSTS) {
    throw new Error("REDIS_HOSTS environment variable is not defined");
}

const clusterNodes = REDIS_HOSTS.split(',').map(node => {
    const [host, port] = node.split(':');
    if (!host || !port) {
        throw new Error(`Invalid Redis host definition: ${node}`);
    }
    return { host, port: parseInt(port, 10) };
});

// Create and connect a Redis Cluster client
export const redisClient = new Redis.Cluster(clusterNodes, {
    redisOptions: {
        password: REDIS_PASSWORD || "",
    },
    clusterRetryStrategy: (times: number) => {
        // End reconnecting after 10 attempts
        if (times >= 10) {
            return undefined;
        }
        // Reconnect after a backoff time (exponentially growing)
        return Math.min(times * 100, 3000);
    },
});

redisClient.on('connect', () => console.info('Redis cluster client connected', REDIS_HOSTS));
redisClient.on('error', (err) => {
    console.error("Redis cluster connection error:", err.message);
});

export const setCache = async (key: string, value: string) => {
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

        if (typeof value === 'string' && value.length > 500 * 1024) { // 500 KB LIMIT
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
            console.warn("Redis cluster is down, skipping getCache.");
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
