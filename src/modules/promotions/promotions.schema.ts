import compositeSearchSchema from "../compositeSearch/compositeSearch.schema";
import {_} from 'lodash'

// deep cloning the exisiting compositeSearchSchema
const promotionsSchema = _.cloneDeep(compositeSearchSchema)

const PromotionsRequestSchema = {
    type: 'object',
    properties: {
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
    required: ['domain', 'refinements']
}

promotionsSchema.querystring = PromotionsRequestSchema

export default promotionsSchema