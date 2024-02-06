
enum AllowedKeys {
    getYears = "getYears",
    getMakes = "getMakes",
    getModels = "getModels",
    getSubmodels = "getSubmodels",
    getEngines = "getEngines",
}
const VehicleSchema ={
    querystring: {
        type: "object",
        required: ["op"],
        properties: {
            op: { type: "string" },
            "vehicle[year]": { type: "string" },
            "vehicle[make]": { type: "string" },
            "vehicle[model]": { type: "string" },
            "vehicle[submodel]": { type: "string" },
        },
    },

    response: {
        200: {
            type: "object",
            properties: {
                _callstatus: {
                    type: "object",
                    properties: {
                        response_time: { type: "string" },
                    },
                },
                _payload: {
                    type: "object",
                    properties: {
                        result: {
                            type: "object",
                            properties: {
                                [AllowedKeys.getYears]: {
                                    type: "object",
                                    properties: {
                                        value: { type: "string" },
                                    },
                                },
                                [AllowedKeys.getMakes]: {
                                    type: "object",
                                    properties: {
                                        value: { type: "string" },
                                    },
                                },
                                [AllowedKeys.getModels]: {
                                    type: "object",
                                    properties: {
                                        value: { type: "string" },
                                    },
                                },
                                [AllowedKeys.getSubmodels]: {
                                    type: "object",
                                    properties: {
                                        value: { type: "string" },
                                    },
                                },
                                [AllowedKeys.getEngines]: {
                                    type: "object",
                                    properties: {
                                        value: { type: "string" },
                                    },
                                },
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

export  {
    VehicleSchema
};
