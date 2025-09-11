import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })
import 'newrelic'
import buildApp from './app'
import { PageTypeCacheManagement } from './modules/pageType/pageType.cache.management'

const PORT = process.env.PORT ?? 5000
const HOST = process.env.HOST ?? 'localhost'

async function startServer(): Promise<void> {
    const app = await buildApp()

    app.listen(PORT, HOST, (error) => {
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
            setTimeout(() => {
                PageTypeCacheManagement.warmCacheOnStartup();
            }, 2000);
        } catch (error: any) {
            const errorMessage = typeof error === 'string' ? error : (error?.message || JSON.stringify(error));
            console.error('[App] Error during cache warming:', errorMessage);
        }
    });
}

startServer()
