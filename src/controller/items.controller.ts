import { type FastifyRequest } from 'fastify'
import { type FastifyReply } from 'fastify/types/reply'
import { items, setItems } from '../data/items-data'
import { v4 as uuidv4 } from 'uuid'
import { type RequestBody, type RequestParam } from '../types/itemQueryTypes'

function getItem (req: FastifyRequest<{ Params: RequestParam }>, reply: FastifyReply): void {
    const { id } = req.params
    const item = items.find(item => item.id === id)
    reply.code(200).send(item)
}

function getAllItems (req: FastifyRequest, reply: FastifyReply): void {
    console.log('controller called')
    reply.code(201).send(items)
}

function addItem (req: FastifyRequest<{ Body: RequestBody }>, reply: FastifyReply): void {
    const { item } = req.body
    const newItem = {
        id: uuidv4(),
        item
    }
    const allItems = [...items, newItem]
    setItems(allItems)
    reply.code(201).send(newItem)
}

function deleteItem (req: FastifyRequest<{ Params: RequestParam }>, reply: FastifyReply): void {
    const { id } = req.params
    const updatedItems = items.filter(item => item.id !== id)
    setItems(updatedItems)
    reply.send({ message: `Item ${id} has been deleted` })
}

function updateItem (req: FastifyRequest<{ Body: RequestBody, Params: RequestParam }>, reply: FastifyReply): void {
    const { id } = req.params
    const { item } = req.body
    const updatedItems = items.map(el => {
        if (el.id === id) {
            el.item = item
        }
        return el
    })

    setItems(updatedItems)
    reply.send(`Item ${id} has been updated`)
}

export {
    getItem,
    getAllItems,
    addItem,
    deleteItem,
    updateItem
}
