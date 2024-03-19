import 'newrelic'
import { configDotenv } from 'dotenv'
import buildApp from './app'

const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

const PORT = process.env.PORT ?? 5000

async function startServer (): Promise<void> {
    const app = await buildApp()

    app.listen(PORT, '0.0.0.0', (error) => {
        if (error) {
            app.log.error(error);
            process.exit(1);
        }
    });
}

startServer()
