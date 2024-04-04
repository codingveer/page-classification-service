import 'newrelic'
import { configDotenv } from 'dotenv'
import buildApp from './app'

const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })

const PORT = process.env.PORT ?? 5000
const HOST = process.env.HOST ?? 'localhost'

async function startServer (): Promise<void> {
    const app = await buildApp()

    app.listen(PORT, HOST, (error) => {
        if (error) {
            app.log.error(error);
            app.swagger();
            process.exit(1);
        }
    });
}

startServer()
