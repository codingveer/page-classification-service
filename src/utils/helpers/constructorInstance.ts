import  ConstructorIOClient from '@constructor-io/constructorio-node';

const constructorIO = new ConstructorIOClient({
    apiKey: 'key_4rqb86yvgWiFMTWA',
});

export const constructorInstance =(apiKey: string,
    apiToken?: string,
    securityToken?: string,
    serviceUrl?: string
) => {
    const CIO = new ConstructorIOClient({
        apiKey: apiKey ||'key_4rqb86yvgWiFMTWA',
        apiToken: apiToken ||'key_4rqb86yvgWiFMTWA',
        securityToken:securityToken ||'6YLrZqzFPpX3SijTnZuw7ahQSR9UMf',
        serviceUrl: serviceUrl||'https://ac.cnstrc.com',
    });
    return CIO
}

export default constructorIO