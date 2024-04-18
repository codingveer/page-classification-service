import fastify, { type FastifyInstance } from 'fastify'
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
import pagesRoute from './modules/pages/pages.route'

async function buildApp(): Promise<FastifyInstance> {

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

    // Swagger Options
    const swaggerOptions = {
        swagger: {
            info: {
                title: 'My Title',
                description: 'My Description.',
                version: '1.0.0'
            },
            host: 'localhost:8005',
            schemes: ['http', 'https'],
            consumes: ['application/json'],
            produces: ['application/json'],
            tags: [{ name: 'Default', description: 'Default' }]
        }
    }

    const swaggerUiOptions = {
        routePrefix: '/docs',
        exposeRoute: true
    }

    // Register Swagger
    app.register(fastifySwagger, swaggerOptions)
    app.register(fastifySwaggerUi, swaggerUiOptions)

    // CORS handling
    app.register(fastifyCors, {
        origin: "*"
    })

    app.addHook('preHandler', (request: any, reply: any, done: any) => {
        // Your middleware-like logic here
        console.log('Global preHandler hook executed');
        response(request, reply, done)
        preloadMiddleware(request, reply, done)
        // done();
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
    app.register(pagesRoute)
    app.register(navigationCatgoryRoute)

    return app
}

export default buildApp
