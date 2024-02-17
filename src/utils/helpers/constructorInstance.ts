import  ConstructorIOClient from '@constructor-io/constructorio-node';

const constructorIO = new ConstructorIOClient({
    apiKey: process.env.CONSTRUCTOR_API_KEY || 'key_ez5f1M8x2Vg8qhEv',
});

export const constructorInstance =(apiKey?: string) => {
    const CIO = new ConstructorIOClient({
        apiKey: apiKey ||'key_4rqb86yvgWiFMTWA',
    });
    return CIO
}

export default constructorIO