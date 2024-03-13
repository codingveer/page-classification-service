import  ConstructorIOClient from '@constructor-io/constructorio-node';
import { UserParameters } from '@constructor-io/constructorio-node/src/types';
import { networkInterfaces } from 'os';
const constructorIO = new ConstructorIOClient({
    apiKey: 'key_4rqb86yvgWiFMTWA',
});

export const constructorInstance =(apiKey?: string,securityToken?:string) => {
    const CIO = new ConstructorIOClient({
        apiKey: apiKey ||'key_4rqb86yvgWiFMTWA',
        apiToken: apiKey ||'key_4rqb86yvgWiFMTWA',
        securityToken:securityToken ||'6YLrZqzFPpX3SijTnZuw7ahQSR9UMf',
        serviceUrl: 'https://ac.cnstrc.com',
    });
    return CIO
}
export default constructorIO