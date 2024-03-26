import ConstructorIOClient from '@constructor-io/constructorio-node';

const constructorIO = new ConstructorIOClient({
    apiKey: process.env.CONSTRUCTOR_API_KEY || 'key_4rqb86yvgWiFMTWA',
});

export const constructorInstance = (apiKey: string) => {
    const CIO = new ConstructorIOClient({
        apiKey,
        apiToken: apiKey,
        securityToken: process.env.CONSTRUCTOR_SECURITY_TOKEN,
        serviceUrl: process.env.CONSTRUCTOR_SERVICE_URL
    });
    return CIO
}

export default constructorIO
