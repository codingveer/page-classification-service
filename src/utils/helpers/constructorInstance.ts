import ConstructorIOClient from '@constructor-io/constructorio-node';

export const constructorInstance = (apiKey: string) => {
    const CIO = new ConstructorIOClient({
        apiKey,
        apiToken: apiKey,
        securityToken: process.env.CONSTRUCTOR_SECURITY_TOKEN,
        serviceUrl: process.env.CONSTRUCTOR_SERVICE_URL
    });
    return CIO
}