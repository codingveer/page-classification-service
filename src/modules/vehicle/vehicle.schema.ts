enum AllowedKeys {
    getYears = "getYears",
    getMakes = "getMakes",
    getModels = "getModels",
    getSubModels = "getSubModels",
    getEngines = "getEngines",
}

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
            "vehicle[year]": { type: "string" },
            "vehicle[make]": { type: "string" },
            "vehicle[model]": { type: "string" },
            "vehicle[submodel]": { type: "string" },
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
                                [AllowedKeys.getYears]: operationSchema,
                                [AllowedKeys.getMakes]: operationSchema,
                                [AllowedKeys.getModels]: operationSchema,
                                [AllowedKeys.getSubModels]: operationSchema,
                                [AllowedKeys.getEngines]: operationSchema,
                            },
                        },
                        format: { type: "string" },
                        method: { type: "string" },
                    },
                },
            },
        },
    },
};

export {
    VehicleSchema
};
