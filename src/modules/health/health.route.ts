import { FastifyInstance } from 'fastify';
import { healthCheckController, readinessCheckController } from './health.controller';
import { performanceMonitor } from '../../utils/helpers/performanceMonitor';

async function healthRoutes(fastify: FastifyInstance) {
    // Health check endpoint for load balancers
    fastify.get('/health', {
        schema: {
            description: 'Health check endpoint',
            tags: ['health'],
            response: {
                200: {
                    type: 'object',
                    properties: {
                        status: { type: 'string', enum: ['healthy', 'degraded', 'unhealthy'] },
                        timestamp: { type: 'string' },
                        services: { type: 'object' },
                        performance: { type: 'object' }
                    }
                },
                503: {
                    type: 'object',
                    properties: {
                        status: { type: 'string' },
                        timestamp: { type: 'string' },
                        services: { type: 'object' }
                    }
                }
            }
        }
    }, healthCheckController);

    // Readiness check for Kubernetes
    fastify.get('/ready', {
        schema: {
            description: 'Readiness check endpoint',
            tags: ['health'],
            response: {
                200: {
                    type: 'object',
                    properties: {
                        status: { type: 'string' },
                        timestamp: { type: 'string' }
                    }
                },
                503: {
                    type: 'object',
                    properties: {
                        status: { type: 'string' },
                        timestamp: { type: 'string' },
                        services: { type: 'object' }
                    }
                }
            }
        }
    }, readinessCheckController);

    // Liveness check for Kubernetes
    fastify.get('/live', async (request, reply) => {
        reply.code(200).send({ status: 'alive', timestamp: new Date().toISOString() });
    });

    // Performance metrics endpoint
    fastify.get('/metrics', async (request, reply) => {
        const query = request.query as { operation?: string; minutes?: string };
        const lastMinutes = query.minutes ? parseInt(query.minutes, 10) : undefined;

        const stats = query.operation
            ? { [query.operation]: performanceMonitor.getStats(query.operation, lastMinutes) }
            : performanceMonitor.getAllStats(lastMinutes);

        reply.code(200).send({
            timestamp: new Date().toISOString(),
            timeframe: lastMinutes ? `Last ${lastMinutes} minutes` : 'All time',
            metrics: stats
        });
    });
}

export default healthRoutes;