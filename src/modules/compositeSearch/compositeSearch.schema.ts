import { Product } from "../search/search.schema";

const SearchRequestSchema = {
    type: 'object',
    properties: {
        q: { type: 'string' },
        domain: { type: 'string' },
        refinements: {
            type: 'object',
            additionalProperties: { type: 'string' }
        },
        size: { type: 'integer' },
        itemperpage: { type: 'string' },
        currentpage: { type: 'string' },
        sort: { type: 'string' }
    },
    required: ['q', 'domain']
}

const metaSchema = {
    type: 'object',
    properties: {
        title: { type: 'string' },
        tags: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    properties: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                key: { type: 'string' },
                                value: { type: 'string' }
                            },
                        }
                    }
                },
            }
        }
    },
};

const compositeSearchSchema = {
    querystring: SearchRequestSchema,
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        products: { oneOf: [Product, { type: 'null' }, {}] },
                        meta: metaSchema,
                        breadcrumbs: {
                            oneOf: [
                                {
                                    type: 'array',
                                    items: {}
                                },
                                { type: 'null' },
                                {}
                            ]
                        },
                        pageType: { type: 'string' },
                        preload: {
                            type: 'array',
                            items: {}
                        },
                        years: {
                            "type": "array",
                            "items": {
                                "type": "string"
                            }
                        }
                    }
                }
            }
        },
        400: {
            type: 'object',
            properties: {
                message: { type: 'string' },
                error: { type: "string" }
            }
        }
    }
};

export default compositeSearchSchema
