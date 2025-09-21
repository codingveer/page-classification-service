import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

import { test } from 'tap'
import mongoose, { Schema } from 'mongoose'
import { getModelForCollection } from '../../../database/utils/getModelCollection'

test('getModelForCollection utility tests', async (t) => {
    const testSchema = new Schema({
        name: String,
        email: String
    })

    t.beforeEach(async () => {
        // Clear mongoose models before each test
        Object.keys(mongoose.models).forEach(modelName => {
            delete mongoose.models[modelName]
        })
    })

    t.test('should create new model when it does not exist', async (t) => {
        const modelName = 'TestUser'
        const collectionName = 'test_users'

        const model = getModelForCollection(testSchema, collectionName, modelName)

        t.ok(model, 'Model should be created')
        t.equal(model.modelName, modelName, 'Model name should match')
        t.equal(model.collection.name, collectionName, 'Collection name should match')
    })

    t.test('should return existing model when it already exists', async (t) => {
        const modelName = 'ExistingUser'
        const collectionName = 'existing_users'

        // Create model first time
        const firstModel = getModelForCollection(testSchema, collectionName, modelName)

        // Try to create same model again
        const secondModel = getModelForCollection(testSchema, collectionName, modelName)

        t.equal(firstModel, secondModel, 'Should return the same model instance')
        t.ok(mongoose.models[modelName], 'Model should exist in mongoose.models')
    })

    t.test('should handle different collection names for same model', async (t) => {
        const modelName = 'MultiCollectionUser'
        const collectionName1 = 'collection1'
        const collectionName2 = 'collection2'

        const model1 = getModelForCollection(testSchema, collectionName1, modelName)

        // Second call with different collection name should return same model
        const model2 = getModelForCollection(testSchema, collectionName2, modelName)

        t.equal(model1, model2, 'Should return same model regardless of collection name')
    })

    t.test('should work with different schemas', async (t) => {
        const userSchema = new Schema({ name: String })
        const productSchema = new Schema({ title: String, price: Number })

        const userModel = getModelForCollection(userSchema, 'users', 'User')
        const productModel = getModelForCollection(productSchema, 'products', 'Product')

        t.not(userModel === productModel, 'Different models should be different instances')
        t.equal(userModel.modelName, 'User', 'User model name should be correct')
        t.equal(productModel.modelName, 'Product', 'Product model name should be correct')
    })
})