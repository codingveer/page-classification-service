import { AllowedCategoryKeys } from "./itemGroups.type"
const categorydata =
{
    type: 'array',
    items: {
        type: 'object',
        properties: {
            text: { type: 'string' },
            link: { type: 'string' },
            image: { type: 'string' }
        },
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
            link: { type: 'string' },
            categories: { 
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        text: { type: 'string' },
                        link: { type: 'string' },
                        image: { type: 'string' }
                    },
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
            link: { type: 'string' },
            image: { type: 'string' }
        },
    },
}
const SubCategorySchema = {
    querystring: {
        type: "object",
        properties: {
            topLevel: { type: "string" },
            secondLevel: { type: "string" },
            vehicle: {
                type: 'object',
                properties: {
                    year: { type: 'string' },
                    make: { type: 'string' },
                    model: { type: 'string' }
                }
            },
            wos:{type:"string"}
        },
    },
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        [AllowedCategoryKeys.categories]: categorydata,
                        [AllowedCategoryKeys.navigationCategories] :topcategorydata,
                        [AllowedCategoryKeys.categoryParts]:partcategorydata,
                        [AllowedCategoryKeys.header]:headerdata,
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
