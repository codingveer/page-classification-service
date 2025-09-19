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

    try {
        const connectionOptions: mongoose.ConnectOptions = {
            // Timeouts adjusted for environment
            serverSelectionTimeoutMS: process.env.NODE_ENV === 'test' ? 10000 : 3000,
            socketTimeoutMS: process.env.NODE_ENV === 'test' ? 60000 : 20000,
            connectTimeoutMS: process.env.NODE_ENV === 'test' ? 15000 : 5000,
            waitQueueTimeoutMS: process.env.NODE_ENV === 'test' ? 15000 : 5000,

            // Network configuration
            family: 4,
            ssl: true,
            tls: true,
            tlsAllowInvalidCertificates: true,
            tlsAllowInvalidHostnames: true,

            // Connection pool optimization
            maxPoolSize: process.env.NODE_ENV === 'production' ? 200 : 50, // Reduced from 500
            minPoolSize: 5, // Minimum connections to maintain
            maxConnecting: 10, // Increased from 5 for better concurrency
            maxIdleTimeMS: 30000, // Reduced from 60000ms

            // Query optimization
            retryWrites: true,
            retryReads: true,
            readPreference: 'secondaryPreferred', // Use secondary reads when possible

            // Monitoring and heartbeat
            heartbeatFrequencyMS: 5000, // Reduced from 10000ms for faster detection
            serverMonitoringMode: 'stream', // Better monitoring

            // Authentication
            authSource: 'admin',
            authMechanism: 'SCRAM-SHA-1',

            // Buffer settings for better performance
            // Note: bufferMaxEntries deprecated in newer mongoose versions
        };

        Logger.info('Connecting to DocumentDB...');
        const connection = await mongoose.connect(process.env.DOCDB_URI, connectionOptions);
        Logger.info('DocumentDB connection established');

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