import Redis from 'ioredis';
import crypto from "crypto";

const { REDIS_HOSTS, REDIS_PASSWORD, REDIS_CACHE_TTL } = process.env;

// Parse cluster nodes from the environment variable (comma-separated host:port pairs)
const redisClusterNodes = REDIS_HOSTS.split(',').map(node => {
    const [host, port] = node.split(':');
    return { host, port: parseInt(port, 10) };
});

// Create and connect a Redis cluster client using ioredis
export const redisClient = new Redis.Cluster(redisClusterNodes, {
    redisOptions: {
        password: REDIS_PASSWORD || "",
    },
    retryStrategy: (times) => {
        if (times >= 10) {
            return undefined; // Stop retrying after 10 attempts
        }
        return Math.min(times * 100, 3000); // Exponential backoff
    },
});

redisClient.on('connect', () => console.info('Redis cluster client connected'));
redisClient.on('error', (err) => {
    console.error("Redis cluster connection error:", err.message);
});

export const setCache = async (key, value) => {
    try {
        if (!redisClient.status || redisClient.status !== 'ready') {
            console.warn("Redis cluster is down, skipping setCache.");
            return null;
        }

        if (typeof key !== 'string' || key.trim().length === 0) {
            throw new Error('CACHE KEY MUST BE A NON-EMPTY STRING');
        }

        const ttl = parseInt(REDIS_CACHE_TTL || '86400', 10); // Default 1 day
        if (isNaN(ttl) || ttl <= 0) {
            throw new Error('INVALID TTL VALUE');
        }

        return await redisClient.set(key, value, 'EX', ttl);
    } catch (err) {
        console.error("ERROR IN SETCACHE:", err.message);
        throw err;
    }
};

export const getCache = async (key) => {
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

export const getHashedKey = (str) => {
    const hmac = crypto.createHmac("sha256", hashSecret);
    return hmac.update(str).digest("hex");
};
