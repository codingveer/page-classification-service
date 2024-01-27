import { RouteOptions, type FastifyInstance } from 'fastify'
import { autoSuggestOptions } from '../options/autoSuggestOptions'

const autoSuggestRoute = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    fastify.get('/autoSuggest', autoSuggestOptions)

    done()
}

export default autoSuggestRoute
