import { addItem, deleteItem, getAllItems, getItem, updateItem } from './items.controller'
import { AddItem, AllItems, DeleteItem, GetItem, UpdateItem } from './items.schema'
import myFirstMiddleware from './middleware/itemsFirst.middleware'
import mySecondMiddleware from './middleware/itemsSecond.middleware'

const listAllItemsOptions = {
    schema: AllItems,
    preHandler: [
        myFirstMiddleware,
        mySecondMiddleware
    ],
    handler: getAllItems
}

const getItemOptions = {
    schema: GetItem,
    handler: getItem
}

const deleteItemOptions = {
    schema: DeleteItem,
    handler: deleteItem
}

const addItemOptions = {
    schema: AddItem,
    handler: addItem
}

const updateItemOptions = {
    schema: UpdateItem,
    handler: updateItem
}

export {
    listAllItemsOptions,
    getItemOptions,
    deleteItemOptions,
    addItemOptions,
    updateItemOptions
}
