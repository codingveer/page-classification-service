import fastify, { FastifyRequest, type FastifyInstance, FastifyReply } from 'fastify'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import fastifyCors from '@fastify/cors'
import qs from 'qs'
import fastifyCookie from '@fastify/cookie'
import { configDotenv } from 'dotenv'
import fitmentRoute from './modules/fitment/fitment.route'
import mongoosePlugin from './plugins/mongoose'
import pageTypeRoute from './modules/pageType/pageType.route'
import { redisGetCacheMiddleware, redisSetCacheMiddleware } from './utils/helpers/redis/redis.cache.middleware'
import { getLiveData } from './database/lib/liveStore'
import highlightsRoute from './modules/highlights/highlights.route'
import fastifyCompress from '@fastify/compress'
import { PagesOptions } from './modules/pages/pages.options'
import { ProductsOptions } from './modules/products/products.options'
import { PageTypeCacheManagement } from './modules/pageType/pageType.cache.management'
import PageTypePreloadService from './modules/pageType/pageType.preload.service'
import { ErrorHandler } from './utils/shared/errors/standardized'
import { errorHandlingMiddleware, notFoundHandler } from './utils/helpers/error-handling-middleware'
// import { LiveCollectionSchema } from './database/schema'
// import mongoose from 'mongoose'

//DEFINING AN EMPTY OBJECT TYPE "locals"
interface Locals {
    [key: string]: unknown;
}

// ADDING LOCALS OBJECT TO FastifyRequest TYPE
declare module 'fastify' {
    interface FastifyReply {
        locals: Locals;
    }
}

async function buildApp(): Promise<FastifyInstance> {
    const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
    configDotenv({ path: envFile })

    const app: FastifyInstance = fastify({
        /* DIRECTLY USING THE ENV VALUE CAUSING AN ERROR */
        trustProxy: process.env.TRUST_PROXY && process.env.TRUST_PROXY === 'true' ? true : false,
        logger: {
            formatters: {
                level(label) {
                    return { level: label };
                },
            },
            level: 'info',
            serializers: {
                res(reply) {
                    return {
                        statusCode: reply.statusCode,
                        headers: typeof reply.getHeaders === 'function'
                            ? reply.getHeaders()
                            : {},
                    };
                },
                err(error) {
                    return {
                        message: error.message,
                        type: error.code,
                        stack: error.stack || '',
                    };
                },
            },
        },
        querystringParser: str => qs.parse(str),
        

    });

    // Register global error handler
    app.setErrorHandler(ErrorHandler.globalErrorHandler);

    app.addHook('onRequest', (request, reply, done) => {
        if (request.url === '/') {
            request.log.level = 'silent';
        }
        done();
    });

    app.addHook('onRequest', (request, reply, done) => {
        (request as any).performance = {
            startTime: performance.now()
        };
        done();
    });

    app.addHook('onResponse', (request, reply, done) => {
        const duration = performance.now() - (request as any).performance.startTime;
        if (process.env.isBot !== "true") {
            request.log.info({ 
                path: request.url, 
                method: request.method, 
                duration,
                statusCode: reply.statusCode 
            });
        }
        done();
    });

    //ADDING LOCALS OBJECT TO ALL THE INCOMING REQUESTS
    app.addHook('preHandler', (request: FastifyRequest, reply: FastifyReply, done) => {
        if (!reply.locals) {
            reply.locals = {};
        }
        done();
    })

    // CHECKING IF RESPONSE DATA IS IN REDIS
    app.addHook('preHandler', redisGetCacheMiddleware)

    // SAVING THE RESPONSE IN REDIS IF ENABLED
    app.addHook('onSend', redisSetCacheMiddleware)

    // Swagger Options
    const swaggerOptions = {
        swagger: {
            info: {
                title: 'PDP Details Service',
                description: 'Repository to handle everything related to PDP',
                version: '1.0.0',
            },
            schemes: ['http', 'https'],
            consumes: ['application/json'],
            produces: ['application/json'],

        }
    }

    const swaggerUiOptions = {
        routePrefix: '/docs',
        exposeRoute: true,
    }

    // Register Swagger
    app.register(fastifySwagger, swaggerOptions)
    app.register(fastifySwaggerUi, swaggerUiOptions)

    // CORS handling
    app.register(fastifyCors, {
        origin: "*"
    })

    app.register(fastifyCookie)

    app.register(mongoosePlugin);

    // Register routes
    app.get('/', { logLevel: 'silent', }, (req, reply) => {
        reply.code(201).send({ message: 'Hello world' })
    })

    // Route with compression enabled
    app.register(async (instance) => {
        await instance.register(fastifyCompress, { global: false })

        instance.get('/v3/pages', PagesOptions)
        instance.get('/v2/product', ProductsOptions)
    })

    app.get('/live-config', async () => {
        return getLiveData()
    })

    // app.post('/refresh-live-config', async (req, reply) => {
    //     const LiveCollection = mongoose.model('Live_collections', LiveCollectionSchema)
    //     const doc = await LiveCollection.findOne().lean();
    //     if (!doc) {
    //         return reply.code(404).send({ error: 'Live config not found' });
    //     }
    //     setLiveData({
    //         catalogName: doc.catalog,
    //         fitmentName: doc.fitment,
    //         pageTypeName: doc.pagetypes
    //     });
    //     reply.send({ status: 'refreshed', data: doc })
    // })

    // app.register(pagesRoute);
    // app.register(productsRoute);
    app.register(fitmentRoute);
    app.register(pageTypeRoute);
    app.register(highlightsRoute);

    // Register cache management admin routes
    PageTypeCacheManagement.registerRoutes(app);

    // Add startup cache warming hook (non-blocking)
    app.addHook('onReady', async function() {
        // Only warm cache in production/development, not in tests
        if (process.env.NODE_ENV !== 'test') {
            if (process.env.isBot !== "true") console.log('[Startup] Starting background cache warming...');
            
            // Run cache warming in background to avoid blocking startup
            setImmediate(async () => {
                try {
                    const cacheStatus = await PageTypePreloadService.getCacheStatus();
                    if (!cacheStatus.healthy) {
                        if (process.env.isBot !== "true") console.log('[Startup] Cache not healthy, preloading in background...');
                        const result = await PageTypePreloadService.preloadAllPageTypeData();
                        if (result.success) {
                            if (process.env.isBot !== "true") console.log('[Startup] Background cache warming completed successfully');
                        } else {
                            const errorMessage = typeof result.error === 'string' ? result.error : JSON.stringify(result.error);
                            console.error('[Startup] Background cache warming failed:', errorMessage);
                        }
                    } else {
                        if (process.env.isBot !== "true") console.log('[Startup] Cache already healthy, skipping preload');
                    }
                } catch (error: any) {
                    console.error('[Startup] Background cache warming error:', error.message);
                    // Continue even if cache warming fails
                }
            });
        }
    });
    app.setErrorHandler(errorHandlingMiddleware);
    app.setNotFoundHandler(notFoundHandler);

    return app
}

export default buildApp
