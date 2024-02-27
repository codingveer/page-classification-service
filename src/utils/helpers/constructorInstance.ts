import  ConstructorIOClient from '@constructor-io/constructorio-node';

const constructorIO = new ConstructorIOClient({
    apiKey: process.env.CONSTRUCTOR_API_KEY || 'key_4rqb86yvgWiFMTWA',
});

export const constructorInstance =(apiKey?: string) => {
    const CIO = new ConstructorIOClient({
        apiKey: apiKey ||'key_EAgI680RVl4w8C4T',
    });
    return CIO
}

export default constructorIO