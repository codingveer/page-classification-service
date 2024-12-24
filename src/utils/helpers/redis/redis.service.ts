import {createClient, RedisClientOptions} from 'redis';
import crypto from "crypto";

type RetryOptions = {
    error?: {code : string};
    total_retry_time: number;
    attempt: number;
}
interface CustomRedisClientOptions extends RedisClientOptions {
    retry_strategy?: (options: RetryOptions) => number | Error | undefined;
}

const { REDIS_HOST, REDIS_PORT, REDIS_PASSWORD } = process.env;
const redisConfig: CustomRedisClientOptions = {
    socket: {
        host: REDIS_HOST,
        port: parseInt(REDIS_PORT, 10),
    },
    password : REDIS_PASSWORD || "",
    retry_strategy: function (options: RetryOptions) {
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
    console.error("Redis connection error:", err.message);
});

redisClient.on('connect', async () =>  console.info('redis client connected ', REDIS_HOST))

export const setCache = async (key: string, value:string) => {
    try {
        const ttl : number = parseInt(process.env.REDIS_CACHE_TTL || "86400", 10); // DEFAULT TTL TO 24 HOURSs IF NOT SPECIFIED
        return await redisClient.set(key, value /* ACCEPTS ONLY STRING OR BUFFER VALUE */, {
            EX: ttl,
        });
    } catch (err) {
        console.error("Error in setCache:", err.message);
        throw err
    }
};

export const getCache = async (key:string) => {
    try {
        const data = await redisClient.get(key);
        return data ? JSON.parse(data) : null;
    } catch (err) {
        console.error("Error in getCache:", err.message);
        return null;
    }
};

const hashSecret = process.env.HASH_SECRET || "LOCAL_HASH_SECRET";

export const getHashedKey = (str : string) => {
    const hmac = crypto.createHmac("sha256", hashSecret);
    return hmac.update(str).digest("hex");
};

