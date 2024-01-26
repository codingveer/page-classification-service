interface Item {
    id: string
    item: string
}

export let items = [
    { id: '1', item: 'Item 1' },
    { id: '2', item: 'Item 2' },
    { id: '3', item: 'Item 3' },
    { id: '4', item: 'Item 4' }
]

export const setItems = (updatedItems: Item[]): void => {
    items = updatedItems
}
