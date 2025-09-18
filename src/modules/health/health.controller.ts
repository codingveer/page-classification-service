import { FastifyRequest, FastifyReply } from 'fastify';
import { rtpiCircuitBreaker, inventoryCircuitBreaker, imageServiceCircuitBreaker, reviewServiceCircuitBreaker } from '../../utils/helpers/circuitBreaker';
import { getCache, setCache } from '../../utils/helpers/redis/redis.service';
import mongoose from 'mongoose';

interface HealthCheckResponse {
    status: 'healthy' | 'degraded' | 'unhealthy';
    timestamp: string;
    services: {
        database: ServiceHealth;
        redis: ServiceHealth;
        rtpi: ServiceHealth;
        inventory: ServiceHealth;
        imageService: ServiceHealth;
        reviewService: ServiceHealth;
    };
    performance: {
        uptime: number;
        memoryUsage: NodeJS.MemoryUsage;
    };
}

interface ServiceHealth {
    status: 'healthy' | 'degraded' | 'unhealthy';
    responseTime?: number;
    lastChecked: string;
    circuitBreakerState?: string;
    details?: string;
}

export const healthCheckController = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const startTime = Date.now();
    const healthCheck: HealthCheckResponse = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        services: {
            database: await checkDatabaseHealth(),
            redis: await checkRedisHealth(),
            rtpi: checkCircuitBreakerHealth(rtpiCircuitBreaker),
            inventory: checkCircuitBreakerHealth(inventoryCircuitBreaker),
            imageService: checkCircuitBreakerHealth(imageServiceCircuitBreaker),
            reviewService: checkCircuitBreakerHealth(reviewServiceCircuitBreaker),
        },
        performance: {
            uptime: process.uptime(),
            memoryUsage: process.memoryUsage(),
        }
    };

    // Determine overall health status
    const serviceStatuses = Object.values(healthCheck.services).map(service => service.status);
    const unhealthyCount = serviceStatuses.filter(status => status === 'unhealthy').length;
    const degradedCount = serviceStatuses.filter(status => status === 'degraded').length;

    if (unhealthyCount > 2) {
        healthCheck.status = 'unhealthy';
        reply.code(503);
    } else if (unhealthyCount > 0 || degradedCount > 1) {
        healthCheck.status = 'degraded';
        reply.code(200);
    } else {
        healthCheck.status = 'healthy';
        reply.code(200);
    }

    reply.send(healthCheck);
};

export const readinessCheckController = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const checks = await Promise.allSettled([
        checkDatabaseHealth(),
        checkRedisHealth()
    ]);

    const dbHealth = checks[0].status === 'fulfilled' ? checks[0].value : { status: 'unhealthy' as const };
    const redisHealth = checks[1].status === 'fulfilled' ? checks[1].value : { status: 'unhealthy' as const };

    // Service is ready if core services (DB, Redis) are healthy
    const isReady = dbHealth.status !== 'unhealthy' && redisHealth.status !== 'unhealthy';

    if (isReady) {
        reply.code(200).send({ status: 'ready', timestamp: new Date().toISOString() });
    } else {
        reply.code(503).send({
            status: 'not ready',
            timestamp: new Date().toISOString(),
            services: { database: dbHealth, redis: redisHealth }
        });
    }
};

async function checkDatabaseHealth(): Promise<ServiceHealth> {
    const startTime = Date.now();
    try {
        if (mongoose.connection.readyState !== 1) {
            return {
                status: 'unhealthy',
                responseTime: Date.now() - startTime,
                lastChecked: new Date().toISOString(),
                details: 'Database not connected'
            };
        }

        // Simple ping to check database responsiveness
        await mongoose.connection.db.admin().ping();

        return {
            status: 'healthy',
            responseTime: Date.now() - startTime,
            lastChecked: new Date().toISOString()
        };
    } catch (error) {
        return {
            status: 'unhealthy',
            responseTime: Date.now() - startTime,
            lastChecked: new Date().toISOString(),
            details: error.message
        };
    }
}

async function checkRedisHealth(): Promise<ServiceHealth> {
    const startTime = Date.now();
    try {
        const testKey = 'health_check_test';
        const testValue = 'test';

        // Test Redis write/read
        await setCache(testKey, testValue, true, 5); // 5 second TTL
        const retrieved = await getCache(testKey);

        if (retrieved === testValue) {
            return {
                status: 'healthy',
                responseTime: Date.now() - startTime,
                lastChecked: new Date().toISOString()
            };
        } else {
            return {
                status: 'degraded',
                responseTime: Date.now() - startTime,
                lastChecked: new Date().toISOString(),
                details: 'Redis read/write test failed'
            };
        }
    } catch (error) {
        return {
            status: 'unhealthy',
            responseTime: Date.now() - startTime,
            lastChecked: new Date().toISOString(),
            details: error.message
        };
    }
}

function checkCircuitBreakerHealth(circuitBreaker: any): ServiceHealth {
    const stats = circuitBreaker.getStats();
    const state = circuitBreaker.getState();

    let status: 'healthy' | 'degraded' | 'unhealthy';

    switch (state) {
        case 'CLOSED':
            status = 'healthy';
            break;
        case 'HALF_OPEN':
            status = 'degraded';
            break;
        case 'OPEN':
            status = 'unhealthy';
            break;
        default:
            status = 'unhealthy';
    }

    return {
        status,
        lastChecked: new Date().toISOString(),
        circuitBreakerState: state,
        details: `Failure count: ${stats.failureCount}`
    };
}