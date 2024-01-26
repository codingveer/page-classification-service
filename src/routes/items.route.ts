import { RouteOptions, type FastifyInstance } from 'fastify'
import { addItemOptions, deleteItemOptions, getItemOptions, listAllItemsOptions, updateItemOptions } from '../options/itemOptions'

const itemRoutes = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    // Get all items
    fastify.get('/items', listAllItemsOptions)

    // Get an item by id
    fastify.get('/item/:id', getItemOptions)

    // Add an item
    fastify.post('/item', addItemOptions)

    // Delete an item by id
    fastify.delete('/item/:id', deleteItemOptions)

    // Update an item by id
    fastify.put('/item/:id', updateItemOptions)

    done()
}

export default itemRoutes
