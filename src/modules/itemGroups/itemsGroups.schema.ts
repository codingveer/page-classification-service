const categorydata =
{
    type: 'array',
    items: {
        type: 'object',
        properties: {
            text: { type: 'string' },
            url: { type: 'string' },
            image: { type: 'string' }
        },
        //   required: ['text', 'link', 'pruned']
    },
}
const headerdata =
{
    type:'string'
}
const topcategorydata =
{
    type: 'array',
    items: {
        type: 'object',
        properties: {
            text: { type: 'string' },
            url: { type: 'string' },
            categories: { 
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        text: { type: 'string' },
                        url: { type: 'string' },
                        image: { type: 'string' }
                    },
                    //   required: ['text', 'link', 'pruned']
                }
            }
        },
    }
}
const partcategorydata =
{
    type: 'array',
    items: {
        type: 'object',
        properties: {
            text: { type: 'string' },
            url: { type: 'string' },
            image: { type: 'string' }
        },
        //   required: ['text', 'link', 'pruned']
    },
}
const SubCategorySchema = {
    querystring: {
        type: "object",
        properties: {
            topLevel: { type: "string" },
            secondLevel: { type: "string" }
        },
    },
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        ["categories"]: categorydata,
                        ["navigationCategories"] :topcategorydata,
                        ["categoryParts"]:partcategorydata,
                        ["header"]:headerdata,
                    },
                }
            },
        },
        400: {
            type: 'object',
            properties: {
                message: { type: 'string' },
                error: { type: "string" }
            }
        }
    }
}



export { SubCategorySchema}
