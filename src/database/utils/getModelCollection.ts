import mongoose from 'mongoose';

export function getModelForCollection(schema, collectionName, modelName) {
    if (mongoose.models[modelName]) {
        return mongoose.models[modelName];
    }

    return mongoose.model(modelName, schema, collectionName);
}
