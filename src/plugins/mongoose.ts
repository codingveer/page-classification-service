import fp from 'fastify-plugin';
import mongoose from 'mongoose';
import connectToDatabase from '../database';
import { setLiveData } from '../database/lib/liveStore';
import { LiveCollectionSchema } from '../database/schema';
import Logger from '../utils/shared/core/Logger';

async function mongoosePlugin(fastify) {
    try {
        Logger.info('Initializing MongoDB connection...');

        // Set a timeout for the database connection
        const connectionTimeout = setTimeout(() => {
            Logger.error('Database connection timeout after 10 seconds');
            process.exit(1);
        }, 10000);

        // Attempt to connect to the database
        const connection = await connectToDatabase();

        // Clear the timeout if connection is successful
        clearTimeout(connectionTimeout);

        Logger.info('MongoDB connection established successfully');

        // Decorate fastify with mongoose
        fastify.decorate('mongoose', { mongoose });
        setLiveData({ catalogName: "catalog", fitmentName: "fitment", pageTypeName: "pagetypes" });

        // Load live configuration
        // Logger.info('Loading live configuration...');
        // const LiveCollection = mongoose.model('Live_collections', LiveCollectionSchema);
        // const doc = await LiveCollection.findOne();

        // if (doc) {
        //     setLiveData({ 
        //         catalogName: doc.catalog, 
        //         fitmentName: doc.fitment, 
        //         pageTypeName: doc.pagetypes 
        //     });
        //     Logger.info('Live configuration loaded successfully');
        // } else {
        //     Logger.warn('No live configuration found in live_collections collection');
        // }

        // Add connection monitoring
        mongoose.connection.on('disconnected', () => {
            if ((global as any).__manualDisconnect) {
                return
            }
            Logger.error('MongoDB disconnected. Attempting to reconnect...');
            process.exit(1); // Exit if database disconnects
        });

        mongoose.connection.on('error', (err) => {
            Logger.error(`MongoDB connection error: ${err.message}`);
            process.exit(1); // Exit on connection error
        });

    } catch (error) {
        Logger.error('Failed to initialize MongoDB connection:', {
            message: error.message,
            stack: error.stack,
            code: error.code
        });

        // Exit the process if database connection fails
        process.exit(1);
    }
}

export default fp(mongoosePlugin, {
    name: 'mongoose-plugin',
    dependencies: []
});