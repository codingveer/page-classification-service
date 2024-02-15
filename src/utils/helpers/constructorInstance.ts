import  ConstructorIOClient from '@constructor-io/constructorio-node';

const constructorIO = new ConstructorIOClient({
    apiKey: process.env.CONSTRUCTOR_API_KEY || 'key_ez5f1M8x2Vg8qhEv',
});

export default constructorIO