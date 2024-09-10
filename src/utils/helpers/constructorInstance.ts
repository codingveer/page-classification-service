import ConstructorIOClient from '@constructor-io/constructorio-node';

export const constructorInstance = (force_index?: string) => {
    let apiKey = process.env.CONSTRUCTOR_API_KEY;
    switch (force_index) {
        case 'prod':
            apiKey = process.env.CONSTRUCTOR_PROD_API_KEY;
            break;
        case 'staging':
            apiKey = process.env.CONSTRUCTOR_STAGE_API_KEY;
            break;
        case 'dev':
            apiKey = process.env.CONSTRUCTOR_DEV_API_KEY;
            break;
        case 'vehicle':
            apiKey = process.env.CONSTRUCTOR_VEHICLE_API_KEY;
            break;
        default:
            apiKey = process.env.CONSTRUCTOR_API_KEY;
    }

    const CIO = new ConstructorIOClient({
        apiKey,
        apiToken: apiKey,
        securityToken: process.env.CONSTRUCTOR_SECURITY_TOKEN,
        serviceUrl: process.env.CONSTRUCTOR_SERVICE_URL
    });
    return CIO
}