import fastify, { FastifyRequest, type FastifyInstance, FastifyReply, DoneFuncWithErrOrRes } from 'fastify'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import itemsRoutes from './modules/items/items.route'
import autoSuggestRoute from './modules/autoSuggest/autoSuggest.route'
import searchRoute from './modules/search/search.route'
import compositeSearchRoute from './modules/compositeSearch/compositeSearch.route'
import seoRoute from './modules/seo/seo.route'
import fastifyCors from '@fastify/cors'
import vehicleRoute from './modules/vehicle/vehicle.route'
import preloadMiddleware from './utils/shared/preload'
import response from './utils/shared/response'
import itemGroupsRoutes from './modules/itemGroups/itemsGroups.route'
import qs from 'qs'
import recommendationRoute from './modules/recommendation/recommendation.route'
import fastifyCookie from '@fastify/cookie'
import compositeSeoRoute from './modules/compositSeo/compositeSeo.route'
import yearsRoute from './modules/years/years.route'
import InventoryRoute from './modules/inventory/inventory.route'
import navigationCatgoryRoute from './modules/compositeNavigationCategory/compositeNavigationCategory.route'
import { configDotenv } from 'dotenv'
import shippingOptionsRoute from './modules/shippingOptions/shippingOptions.route'
import { redisGetCacheMiddleware, redisSetCacheMiddleware } from './utils/helpers/redis/redis.cache.middleware'
import pagesRoute from './modules/pages/pages.route'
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
        logger: {
            transport: {
                target: 'pino-pretty',
            },
            level: 'trace',
            serializers: {
                res(reply) {
                    return {
                        statusCode: reply.statusCode,
                        headers: typeof reply.getHeaders === 'function'
                            ? reply.getHeaders()
                            : {},
                    }
                },

                err(error) {
                    return {
                        message: error.message,
                        type: error.code,
                        stack: error.stack || ''
                    };
                },
            }
        },
        querystringParser: str => qs.parse(str)
    })

    //ADDING LOCALS OBJECT TO ALL THE INCOMING REQUESTS
    app.addHook('preHandler',  (request: FastifyRequest, reply: FastifyReply, done) => {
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
                title: 'Product Discovery',
                description: 'Repository to handle everything related to search',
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

    app.addHook('preHandler', (request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes) => {
        response(request, reply, done)
        preloadMiddleware(request, reply, done)
    });
    app.register(fastifyCookie)

    // Register routes
    app.get('/', (req, reply) => {
        reply.code(201).send({ message: 'Hello world' })
    })

    app.register(itemsRoutes);
    app.register(autoSuggestRoute);
    app.register(vehicleRoute);
    app.register(searchRoute);
    app.register(compositeSearchRoute);
    app.register(seoRoute);
    app.register(itemGroupsRoutes);
    app.register(recommendationRoute)
    app.register(compositeSeoRoute);
    app.register(yearsRoute)
    app.register(InventoryRoute)
    app.register(navigationCatgoryRoute)
    app.register(shippingOptionsRoute);
    app.register(pagesRoute)

    return app
}

export default buildApp
