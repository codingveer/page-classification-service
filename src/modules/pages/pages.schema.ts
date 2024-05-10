import Product from '../compositeSearch/compositeSearch.schema'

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

const PagesSchema = {
    response: {
        200: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    properties: {
                        summary: {
                            type: 'object',
                            properties: {
                              data: { type: ['string', 'null'] }
                            },
                            additionalProperties: false
                          },
                          heroshot: { type: 'object' },
                          articles: { type: 'object' },
                          ["breadcrumbs"]: {
                            oneOf: [
                                {
                                    type: 'array',
                                    items: {}
                                },
                                { type: 'null' },
                                { }
                            ]
                        },
                        header: { type: ['string', 'null'] },
                        headings: { type: 'object' },
                        ["meta"]: metaSchema,
                        products:{oneOf: [Product, {type: 'null'}, { }]},
                        videos: { type: 'array' },
                        widgets: { type: 'array' },
     years: {
          type: 'object',
          properties: {
            error: {
              type: 'object',
              properties: {
                message: { type: ['string', 'null'] },
                name: { type: ['string', 'null'] },
                body: { type: 'object' }
              },
              additionalProperties: false
            }
          },
          additionalProperties: false
        },
        reviews: { type: 'array' }
      },
      
                    },
        },
        additionalProperties: false

    },
        400: {
            type: 'object',
            properties: {
                message: { type: 'string' },
                error: { type: "string"}
            }
        }
    }
};



// Define the JSON schema for response validation



  
export default PagesSchema
