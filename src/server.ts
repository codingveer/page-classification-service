import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })
import 'newrelic'
import buildApp from './app'
import { PageTypeCacheManagement } from './modules/pageType/pageType.cache.management'
import { PageTypePreloadService } from './modules/pageType/pageType.preload.service'

const PORT = process.env.PORT ?? 8006
const HOST = process.env.HOST ?? 'localhost'

async function startServer(): Promise<void> {
    const app = await buildApp()

    app.listen({ port: Number(PORT), host: HOST }, (error) => {
        if (error) {
            app.log.error(error);
            app.swagger();
            process.exit(1);
        }
    });

    // Warm cache on startup (after database connection is ready)
    app.ready(async () => {
        try {
            // Small delay to ensure database is fully connected
            setTimeout(async () => {
                const cacheStatus = await PageTypePreloadService.getCacheStatus();
                if (!cacheStatus.healthy) {
                    const result = await PageTypePreloadService.preloadAllPageTypeData();
                    if (!result.success) {
                        console.error('[Startup] Cache preload failed:', result.error);
                    }
                } else {
                    // Load existing cache data into memory for fast access
                    const memoryResult = await PageTypePreloadService.loadInMemoryCache();
                    if (!memoryResult.success) {
                        console.error('[Startup] Failed to load memory cache:', memoryResult.error);
                    }
                }
            }, 2000);
        } catch (error: any) {
            const errorMessage = typeof error === 'string' ? error : (error?.message || JSON.stringify(error));
            console.error('[App] Error during cache warming:', errorMessage);
        }
    });
}

startServer()
