import mongoose from 'mongoose';
import Logger from '../utils/shared/core/Logger';

let isConnected;
let retryCount = 0;
const maxRetries = 3;
const retryDelay = 1000; // 1 second

export const connectToDatabase = async (): Promise<mongoose.Connection> => {
    if (isConnected) {
        return mongoose.connection;
    }

    const startTime = process.hrtime.bigint();
    try {
        const connectionOptions: mongoose.ConnectOptions = {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
            family: 4,
            maxPoolSize: 10,
            minPoolSize: 5,
            ssl: true,
            tls: true,
            tlsAllowInvalidCertificates: true,
            tlsAllowInvalidHostnames: true,
            retryWrites: true,
            retryReads: true,
            connectTimeoutMS: 10000,
            heartbeatFrequencyMS: 10000,
            maxIdleTimeMS: 60000,
            waitQueueTimeoutMS: 10000,
            maxConnecting: 5,
            directConnection: true,
            authSource: 'admin',
            authMechanism: 'SCRAM-SHA-1'
        };

        Logger.info('Connecting to DocumentDB...');
        const connection = await mongoose.connect(process.env.DOCDB_URI, connectionOptions);
        const endTime = process.hrtime.bigint();
        const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds
        Logger.info(`DocumentDB connection established in ${duration.toFixed(2)}ms`);

        isConnected = true;
        retryCount = 0;

        // Add connection monitoring
        mongoose.connection.on('disconnected', () => {
            if ((global as any).__manualDisconnect) {
                Logger.info('DocumentDB disconnected manually.');
                return; // Don't attempt to reconnect
            }
            Logger.error('DocumentDB disconnected. Attempting to reconnect...');
            isConnected = false;

            setTimeout(connectToDatabase, retryDelay);
        });

        mongoose.connection.on('error', (err) => {
            Logger.error(`DocumentDB connection error: ${err.message}`);
            isConnected = false;
            setTimeout(connectToDatabase, retryDelay);
        });

        mongoose.connection.on('reconnected', () => {
            Logger.info('DocumentDB reconnected successfully');
            isConnected = true;
            retryCount = 0;
        });

        return mongoose.connection;
    } catch (error) {
        Logger.error(`DocumentDB connection error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        if (retryCount < maxRetries) {
            retryCount++;
            Logger.info(`Retrying connection (${retryCount}/${maxRetries})...`);
            setTimeout(connectToDatabase, retryDelay * retryCount);
        }
        throw error;
    }
};

export default connectToDatabase;