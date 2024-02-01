const Item = {
    type: 'object',
    properties: {
        // id: { type: 'number' },
        item: { type: 'string' }
    }
}

const AllItems = {
    response: {
        200: {
            type: 'array',
            items: Item
        }
    }
}

const GetItem = {
    response: {
        200: Item
    }
}

const DeleteItem = {
    response: {
        200: {
            type: 'object',
            properties: {
                message: { type: 'string' }
            }
        }
    }
}

const AddItem = {
    body: {
        type: 'object',
        required: ['item'],
        properties: {
            item: { type: 'string' }
        }
    },
    response: {
        201: Item
    }
}

const UpdateItem = {
    body: {
        type: 'object',
        required: ['item'],
        properties: {
            item: { type: 'string' }
        }
    },
    response: {
        201: Item
    }
}

export {
    Item,
    AllItems,
    GetItem,
    DeleteItem,
    AddItem,
    UpdateItem
}
