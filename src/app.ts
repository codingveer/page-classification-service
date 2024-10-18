import fastify, { FastifyRequest, type FastifyInstance, FastifyReply } from 'fastify'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import itemsRoutes from './modules/items/items.route'
import autoSuggestRoute from './modules/autoSuggest/autoSuggest.route'
import searchRoute from './modules/search/search.route'
import seoRoute from './modules/seo/seo.route'
import fastifyCors from '@fastify/cors'
import vehicleRoute from './modules/vehicle/vehicle.route'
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
import fastifyCompress from '@fastify/compress'
import { searchOptions } from './modules/compositeSearch/compositeSearch.options'
import newrelic from 'newrelic'
import { getXCtrValues } from './utils/helpers'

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
        trustProxy: process.env.TRUST_PROXY === 'true',
        logger: {
            transport: {
                target: 'pino-pretty',
                options: {
                    singleLine: true,  // Log output in a single line
                    translateTime: 'SYS:standard', // Format time
                    ignore: 'pid,hostname', // Ignore unwanted fields
                },
            },
            level: 'trace',
            serializers: {
                res(reply) {
                    return {
                        statusCode: reply.statusCode,
                        headers: typeof reply.getHeaders === 'function' ? reply.getHeaders() : {},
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
    
    // Log incoming requests
    app.addHook('onRequest', (request: FastifyRequest, reply: FastifyReply, done) => {
        // Log request details
        request.log.info({
            method: request.method,
            url: request.url,
            headers: request.headers,
            ip: request.ip,
        }, 'Incoming request');
    
        // Handle New Relic attributes
        if (newrelic && newrelic.addCustomAttribute && request.headers['x-ctr-value']) {
            // Safely add custom attribute if the agent is initialized
            const { ctr } = getXCtrValues(request)
            newrelic.addCustomAttribute('requestURL', request.url);
            newrelic.addCustomAttribute('ctr', ctr);
            newrelic.addCustomAttribute('user_ip', request.ip);
        }
        else {
            // Optionally log or handle the case where New Relic is not available
            // console.warn('New Relic agent is not available.');
        }
        done();
    });
    
    // Log outgoing responses
    app.addHook('onResponse', (reply: FastifyReply, done) => {
        reply.log.info({
            statusCode: reply.statusCode,
            // headers: reply.getHeaders(),
        }, 'Outgoing response');
        // done();
    });
    
    // Adding locals object to all incoming requests
    app.addHook('preHandler', (request: FastifyRequest, reply: FastifyReply, done) => {
        if (!reply.locals) {
            reply.locals = {};
        }
        done();
    });
    // CHECKING IF RESPONSE DATA IS IN REDIS
    // app.addHook('preHandler', redisGetCacheMiddleware)

    // SAVING THE RESPONSE IN REDIS IF ENABLED
    // app.addHook('onSend', redisSetCacheMiddleware)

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

    // Route with compression enabled
    app.register(async (instance) => {
        await instance.register(fastifyCompress, { global: false })

        instance.get('/v2/search', searchOptions)
    })

    app.register(fastifyCookie)

    // Register routes
    app.get('/', { logLevel: 'silent', }, (req, reply) => {
        reply.code(201).send({ message: 'Hello world' })
    })

    app.register(itemsRoutes);
    app.register(autoSuggestRoute);
    app.register(vehicleRoute);
    app.register(searchRoute);
    app.register(seoRoute);
    app.register(itemGroupsRoutes);
    app.register(recommendationRoute)
    app.register(compositeSeoRoute);
    app.register(yearsRoute)
    app.register(InventoryRoute)
    app.register(navigationCatgoryRoute)
    app.register(shippingOptionsRoute);

    return app
}

export default buildApp
