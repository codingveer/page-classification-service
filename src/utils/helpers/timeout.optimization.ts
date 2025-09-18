import axios from 'axios';

/**
 * Optimized timeout configuration for different service types
 */
export const TIMEOUT_CONFIG = {
    // Critical services (block page load)
    critical: {
        database: 3000,
        redis: 1000,
        pageType: 2000
    },

    // Important services (affect core functionality)
    important: {
        rtpi: 3000,
        inventory: 4000,
        productData: 3000
    },

    // Enhancement services (nice-to-have, non-blocking)
    enhancement: {
        cloudinary: 2000,    // Reduced from 5000ms
        reviews: 2000,       // Reduced from 5000ms
        ratings: 2000,       // Reduced from 5000ms
        videos: 1500,        // Reduced from 5000ms
        documents: 1500      // Reduced from 5000ms
    }
};

/**
 * Create axios instance with optimized timeouts for enhancement services
 */
export function createOptimizedAxios(serviceType: keyof typeof TIMEOUT_CONFIG, serviceName: string) {
    const timeout = TIMEOUT_CONFIG[serviceType][serviceName] || 3000;

    return axios.create({
        timeout,
        headers: {
            'User-Agent': 'PAS-Service/1.0',
        }
    });
}

/**
 * Race external calls with timeout to prevent blocking
 */
export async function raceWithTimeout<T>(
    operation: Promise<T>,
    timeoutMs: number,
    fallbackValue: T,
    operationName: string
): Promise<T> {
    try {
        return await Promise.race([
            operation,
            new Promise<T>((_, reject) =>
                setTimeout(() => reject(new Error(`${operationName} timeout after ${timeoutMs}ms`)), timeoutMs)
            )
        ]);
    } catch (error) {
        console.warn(`[TimeoutOptimization] ${operationName} failed - using fallback:`, error.message);
        return fallbackValue;
    }
}

/**
 * Batch external calls with individual timeouts
 */
export async function batchWithTimeouts<T>(
    operations: Array<{
        name: string;
        operation: () => Promise<T>;
        timeout: number;
        fallback: T;
    }>,
    maxConcurrency: number = 3
): Promise<T[]> {
    const results: T[] = [];

    // Process in batches to avoid overwhelming external services
    for (let i = 0; i < operations.length; i += maxConcurrency) {
        const batch = operations.slice(i, i + maxConcurrency);

        const batchResults = await Promise.allSettled(
            batch.map(op =>
                raceWithTimeout(op.operation(), op.timeout, op.fallback, op.name)
            )
        );

        results.push(...batchResults.map(result =>
            result.status === 'fulfilled' ? result.value : null
        ).filter(Boolean));
    }

    return results;
}