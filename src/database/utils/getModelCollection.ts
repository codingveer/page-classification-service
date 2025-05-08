import mongoose from 'mongoose';
// import { capitalizeFirstLetter } from '../../utils/helpers';

export function getModelForCollection(schema, collectionName, modelName) {

    // const modelName = `${baseModelName}_${collectionName}`;
    // const modelName = capitalizeFirstLetter(collectionName);

    if (mongoose.models[modelName]) {
        return mongoose.models[modelName];
    }

    return mongoose.model(modelName, schema, collectionName);
}
