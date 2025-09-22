/**
 * Test App Builder
 * Creates a test-specific Fastify app that bypasses the mongoose plugin conflict
 */

import fastify, { FastifyInstance } from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifyCookie from '@fastify/cookie';
import fastifyCompress from '@fastify/compress';
import { setupInMemoryDatabase } from './in-memory-db';
import { setLiveData } from '../../database/lib/liveStore';
import qs from 'qs';

/**
 * Build a test-specific Fastify app without mongoose plugin
 */
export async function buildTestApp(): Promise<FastifyInstance> {
    try {
        console.log('🏗️ Building test-specific Fastify application...');
        
        // Create Fastify instance
        const app = fastify({
            logger: {
                level: 'error', // Reduce log noise during tests
                prettyPrint: false
            },
            querystringParser: str => qs.parse(str),
        });

        // Register essential plugins
        await app.register(fastifyCors, {
            origin: "*"
        });

        await app.register(fastifyCookie);

        // Register routes directly (bypass mongoose plugin)
        await registerTestRoutes(app);

        console.log('✅ Test app built successfully');
        return app;
    } catch (error) {
        console.error('❌ Failed to build test app:', error);
        throw error;
    }
}

/**
 * Register test routes without mongoose dependency
 */
async function registerTestRoutes(app: FastifyInstance): Promise<void> {
    try {
        // Register routes directly without prefixes (they already have their own prefixes)
        await app.register(async (fastify) => {
            // Import and register product routes
            const productRoutes = await import('../../modules/products/products.route.ts');
            await fastify.register(productRoutes.default);
        });

        await app.register(async (fastify) => {
            // Import and register fitment routes
            const fitmentRoutes = await import('../../modules/fitment/fitment.route.ts');
            await fastify.register(fitmentRoutes.default);
        });

        await app.register(async (fastify) => {
            // Import and register pages routes
            const pagesRoutes = await import('../../modules/pages/pages.route.ts');
            await fastify.register(pagesRoutes.default);
        });

        await app.register(async (fastify) => {
            // Import and register pageType routes
            const pageTypeRoutes = await import('../../modules/pageType/pageType.route.ts');
            await fastify.register(pageTypeRoutes.default);
        });

        await app.register(async (fastify) => {
            // Import and register health routes
            const healthRoutes = await import('../../modules/health/health.route.ts');
            await fastify.register(healthRoutes.default);
        });

        console.log('✅ Test routes registered successfully');
    } catch (error) {
        console.error('❌ Failed to register test routes:', error);
        throw error;
    }
}

/**
 * Setup test app with in-memory database
 */
export async function setupTestAppWithDatabase(): Promise<{
    app: FastifyInstance;
    mongoUri: string;
}> {
    try {
        console.log('🚀 Setting up test app with in-memory database...');
        
        // Setup in-memory database
        const mongoUri = await setupInMemoryDatabase();
        
        // Initialize liveStore with test data
        setLiveData({
            catalogName: 'test_products',
            fitmentName: 'test_fitments',
            pageTypeName: 'test_pagetypes'
        });
        
        // Build test app
        const app = await buildTestApp();
        
        console.log('✅ Test app with database setup complete');
        return { app, mongoUri };
    } catch (error) {
        console.error('❌ Failed to setup test app with database:', error);
        throw error;
    }
}

/**
 * Create a test app that mimics the full app behavior
 */
export async function createFullTestApp(): Promise<FastifyInstance> {
    try {
        console.log('🏗️ Creating full test app...');
        
        // Setup in-memory database first
        const mongoUri = await setupInMemoryDatabase();
        
        // Set environment variable for any code that might check it
        process.env.MONGODB_URI = mongoUri;
        process.env.DOCDB_URI = mongoUri; // Some code might check this
        
        // Initialize liveStore
        setLiveData({
            catalogName: 'test_products',
            fitmentName: 'test_fitments',
            pageTypeName: 'test_pagetypes'
        });
        
        // Build test app
        const app = await buildTestApp();
        
        console.log('✅ Full test app created successfully');
        return app;
    } catch (error) {
        console.error('❌ Failed to create full test app:', error);
        throw error;
    }
}
