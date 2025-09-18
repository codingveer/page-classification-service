/**
 * Non-blocking performance logger
 * Uses setImmediate to avoid blocking the event loop
 */

class PerformanceLogger {
    private static isProduction = process.env.NODE_ENV === 'production';

    /**
     * Non-blocking info log
     */
    static info(message: string, data?: any): void {
        if (this.isProduction) return; // Skip in production

        setImmediate(() => {
            try {
                if (data) {
                    console.log(`[INFO] ${message}`, data);
                } else {
                    console.log(`[INFO] ${message}`);
                }
            } catch (error) {
                // Ignore logging errors to prevent cascading issues
            }
        });
    }

    /**
     * Non-blocking error log (always enabled)
     */
    static error(message: string, error?: any): void {
        setImmediate(() => {
            try {
                if (error) {
                    console.error(`[ERROR] ${message}`, error);
                } else {
                    console.error(`[ERROR] ${message}`);
                }
            } catch (logError) {
                // Fallback to basic console.error
                console.error('[LOGGER ERROR] Failed to log:', message);
            }
        });
    }

    /**
     * Non-blocking warning log
     */
    static warn(message: string, data?: any): void {
        setImmediate(() => {
            try {
                if (data) {
                    console.warn(`[WARN] ${message}`, data);
                } else {
                    console.warn(`[WARN] ${message}`);
                }
            } catch (error) {
                // Ignore logging errors
            }
        });
    }

    /**
     * Immediate blocking log for critical startup/shutdown messages
     */
    static critical(message: string): void {
        console.log(`[CRITICAL] ${message}`);
    }
}

export default PerformanceLogger;