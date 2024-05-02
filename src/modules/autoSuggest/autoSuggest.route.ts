import { RouteOptions, type FastifyInstance } from 'fastify'
import { autoSuggestOptions } from './autoSuggest.options'

const autoSuggestRoute = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    fastify.get('/v2/autosuggest', autoSuggestOptions)

    done()
}

export default autoSuggestRoute
