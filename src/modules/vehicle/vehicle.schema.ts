import { AllowedOpKeys } from './vehicle.types'

const operationSchema = {
    type: "object",
    properties: {
        value: {
            type: ["array", "string"],
        },
    },
};

const VehicleSchema = {
    querystring: {
        type: "object",
        required: ["op"],
        properties: {
            op: { type: "string" },
            vehicle: {
                type: 'object',
                properties: {
                    year: { type: 'string' },
                    make: { type: 'string' },
                    model: { type: 'string' },
                    submodel: { type: 'string' }
                }
            },
            pipeDelimited: { type: ["boolean", "number"] }
        },
    },

    response: {
        200: {
            type: "object",
            properties: {
                _callstatus: {
                    type: "object",
                    properties: {
                        response_time: { type: "number" },
                    },
                },
                _payload: {
                    type: "object",
                    properties: {
                        result: {
                            type: "object",
                            properties: {
                                [AllowedOpKeys.getYears]: operationSchema,
                                [AllowedOpKeys.getMakes]: operationSchema,
                                [AllowedOpKeys.getModels]: operationSchema,
                                [AllowedOpKeys.getSubModels]: operationSchema,
                                [AllowedOpKeys.getEngines]: operationSchema,
                            },
                        },
                        format: { type: "string" },
                        method: { type: "string" },
                    },
                },
            },
        },
        400: {
            type: 'object',
            properties: {
                message: { type: 'string' },
                error: { type: "string" }
            }
        }
    },
};

export {
    VehicleSchema
};
