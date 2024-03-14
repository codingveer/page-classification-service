import fastify, { type FastifyInstance } from 'fastify'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import itemsRoutes from './modules/items/items.route'
import autoSuggestRoute from './modules/autoSuggest/autoSuggest.route'
import searchRoute from './modules/search/search.route'
import seoRoute from './modules/seo/seo.route'
import fastifyCors from '@fastify/cors'
import vehicleRoute from './modules/vehicle/vehicle.route'
import itemGroupsRoutes from './modules/itemGroups/itemsGroups.route'
import recommendationRoute from './modules/recommendation/recommendation.route'
import qs from 'qs'

async function buildApp (): Promise<FastifyInstance> {
    const app: FastifyInstance = fastify({
        logger: true,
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
            host: 'localhost:8010',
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

    // Register the fastify-cookie plugin
    app.register(require('fastify-cookie'));

    // Register routes
    app.get('/', (req, reply) => {
        reply.code(201).send({ message: 'Hello world' })
    })   

    app.register(itemsRoutes);
    app.register(autoSuggestRoute);
    app.register(vehicleRoute);
    app.register(searchRoute);
    app.register(seoRoute);
    app.register(itemGroupsRoutes);
    app.register(recommendationRoute);

    return app
}

export default buildApp
