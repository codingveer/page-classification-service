import { addItem, deleteItem, getAllItems, getItem, updateItem } from '../controller/items.controller'
import sequence from '../middleware'
import { AddItem, AllItems, DeleteItem, GetItem, UpdateItem } from '../schema/itemsSchema'

const listAllItemsOptions = {
  schema: AllItems,
  preHandler: sequence["getAllItems"],
  handler: getAllItems
}

const getItemOptions = {
  schema: GetItem,
  preHandler: sequence["getAllItems"],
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
