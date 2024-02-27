const SeoSchema = {
    querystring: {
        type: "object",
        required: ["op"],
        properties: {
            op: { type: "string" },
            pruned: { type: "string" },
            wos: { type: "string" }
        },
    },
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        listing: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    text: { type: 'string' },
                                    link: { type: 'string' },
                                    pruned: { type: 'boolean' }
                                },
                                //   required: ['text', 'link', 'pruned']
                            }
                        }
                    },
                    // required: ['listing']
                }
            },
            // required: ['data']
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

export { SeoSchema }
