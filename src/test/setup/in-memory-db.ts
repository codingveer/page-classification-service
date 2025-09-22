/**
 * In-Memory Database Setup for Integration Tests
 * Uses MongoDB Memory Server to eliminate external database dependency
 */

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { configDotenv } from 'dotenv';

// Load test environment
const envFile = `.env.${process.env.NODE_ENV ?? 'test'}`;
configDotenv({ path: envFile });

let mongoServer: MongoMemoryServer | null = null;
let isConnected = false;

/**
 * Setup in-memory MongoDB database for testing
 */
export async function setupInMemoryDatabase(): Promise<string> {
    try {
        console.log('🚀 Starting MongoDB Memory Server...');
        
        // Disconnect any existing mongoose connection
        if (mongoose.connection.readyState !== 0) {
            console.log('🔄 Disconnecting existing mongoose connection...');
            await mongoose.disconnect();
        }
        
        // Create MongoDB Memory Server instance
        mongoServer = await MongoMemoryServer.create({
            binary: {
                version: '6.0.0', // Use a stable version
            },
            instance: {
                dbName: 'test_db',
            },
        });

        const mongoUri = mongoServer.getUri();
        console.log(`📡 MongoDB Memory Server URI: ${mongoUri}`);

        // Set the environment variable for the app to use
        process.env.MONGODB_URI = mongoUri;

        // Connect to the in-memory database
        await mongoose.connect(mongoUri, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });

        isConnected = true;
        console.log('✅ Connected to MongoDB Memory Server');

        return mongoUri;
    } catch (error) {
        console.error('❌ Failed to setup in-memory database:', error);
        throw error;
    }
}

/**
 * Teardown in-memory MongoDB database
 */
export async function teardownInMemoryDatabase(): Promise<void> {
    try {
        if (isConnected) {
            console.log('🔄 Disconnecting from MongoDB Memory Server...');
            await mongoose.disconnect();
            isConnected = false;
        }

        if (mongoServer) {
            console.log('🛑 Stopping MongoDB Memory Server...');
            await mongoServer.stop();
            mongoServer = null;
        }

        console.log('✅ In-memory database teardown complete');
    } catch (error) {
        console.error('❌ Failed to teardown in-memory database:', error);
        throw error;
    }
}

/**
 * Get the current MongoDB URI (useful for debugging)
 */
export function getMongoUri(): string | null {
    return mongoServer?.getUri() || null;
}

/**
 * Check if database is connected
 */
export function isDatabaseConnected(): boolean {
    return isConnected && mongoose.connection.readyState === 1;
}

/**
 * Clear all collections in the in-memory database
 */
export async function clearDatabase(): Promise<void> {
    if (!isDatabaseConnected()) {
        throw new Error('Database not connected');
    }

    try {
        const collections = await mongoose.connection.db.collections();
        
        for (const collection of collections) {
            await collection.deleteMany({});
        }
        
        console.log('🧹 Cleared all collections');
    } catch (error) {
        console.error('❌ Failed to clear database:', error);
        throw error;
    }
}

/**
 * Get database connection status
 */
export function getConnectionStatus(): {
    isConnected: boolean;
    readyState: number;
    host?: string;
    port?: number;
    name?: string;
} {
    const connection = mongoose.connection;
    return {
        isConnected: isConnected && connection.readyState === 1,
        readyState: connection.readyState,
        host: connection.host,
        port: connection.port,
        name: connection.name,
    };
}

/**
 * Wait for database to be ready
 */
export async function waitForDatabase(timeoutMs: number = 10000): Promise<void> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeoutMs) {
        if (isDatabaseConnected()) {
            return;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    throw new Error(`Database not ready after ${timeoutMs}ms`);
}

/**
 * Setup database with retry logic
 */
export async function setupDatabaseWithRetry(maxRetries: number = 3): Promise<string> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`🔄 Database setup attempt ${attempt}/${maxRetries}`);
            return await setupInMemoryDatabase();
        } catch (error) {
            lastError = error as Error;
            console.warn(`⚠️ Database setup attempt ${attempt} failed:`, error);
            
            if (attempt < maxRetries) {
                // Cleanup before retry
                await teardownInMemoryDatabase();
                await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
            }
        }
    }
    
    throw new Error(`Database setup failed after ${maxRetries} attempts. Last error: ${lastError?.message}`);
}
