import {createClient} from 'redis';
import crypto from "crypto";

type RetryOptions = {
    error?: {code : string};
    total_retry_time: number;
    attempt: number;
}

type RedisConfig = {
    socket: {
        host: string;
        port: number;
        password: string;
    };
    retry_strategy: (options: RetryOptions) => Error | number | undefined;
}

const { REDIS_HOST, REDIS_PORT, REDIS_PASSWORD } = process.env;

const redisConfig: RedisConfig = {
    socket: {
        host: REDIS_HOST || "127.0.0.1",
        port: parseInt(REDIS_PORT || '6379'),
        password: REDIS_PASSWORD || "",
    },

    retry_strategy: function (options) {
        if (options.error && options.error.code === "ECONNREFUSED") {
            // End reconnecting on a specific error and flush all commands with
            // an individual error
            return new Error("The server refused the connection");
        }

        if (options.total_retry_time > 1000 * 60 * 60) {
            // End reconnecting after a specific timeout and flush all commands
            // with a individual error
            return new Error("Retry time exhausted");
        }

        if (options.attempt > 10) {
            // End reconnecting with built in error
            return undefined;
        }

        // Reconnect after this time
        return Math.min(options.attempt * 100, 3000);
    },
};


// Create and connect a single Redis client
const redisClient = createClient(redisConfig);

redisClient.connect().catch((err) => {
    console.error("Redis connection error:", err);
});

export const setCache = async (key: unknown, value:unknown) => {
    try {
        const ttl = process.env.CACHE_TTL
        await redisClient.set(key as string, value as string /* ACCEPTS ONLY STRING OR BUFFER VALUE */, {
            EX: Number(ttl),
        });
        return true;
    } catch (err) {
        console.error("Error in setCache:", err);
        return null;
    }
};

export const getCache = async (key:string) => {
    try {
        const data = await redisClient.get(key);
        return data ? JSON.parse(data) : null;
    } catch (err) {
        console.error("Error in getCache:", err);
        return null;
    }
};

const hashSecret = process.env.HASH_SECRET || "LOCAL_HASH_SECRET";

export const getHashedKey = (str : string) => {
    const hmac = crypto.createHmac("sha256", hashSecret);
    return hmac.update(str).digest("hex");
};

