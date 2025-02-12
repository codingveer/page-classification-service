exports.config = {
    distributed_tracing: {
        enabled: process.env.NEW_RELIC_DISTRIBUTED_TRACING_ENABLED === 'true',
    },
    logging: {
        level: "error",
    },
    app_name: [process.env.NEW_RELIC_APP_NAME],
    license_key: process.env.NEW_RELIC_LICENSE_KEY
};
