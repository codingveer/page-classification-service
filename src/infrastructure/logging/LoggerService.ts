import { LoggerService as ILoggerService } from '../../domain/interfaces/Service';
import Logger from '../../utils/shared/core/Logger';

export class LoggerService implements ILoggerService {
    debug(message: string, meta?: Record<string, any>): void {
        Logger.debug(message, meta);
    }

    info(message: string, meta?: Record<string, any>): void {
        Logger.info(message, meta);
    }

    warn(message: string, meta?: Record<string, any>): void {
        Logger.warn(message, meta);
    }

    error(message: string, error?: Error, meta?: Record<string, any>): void {
        const logData = {
            ...meta,
            error: error ? {
                name: error.name,
                message: error.message,
                stack: error.stack
            } : undefined
        };
        Logger.error(message, logData);
    }

    performance(message: string, duration: number, meta?: Record<string, any>): void {
        this.info(message, {
            ...meta,
            duration,
            type: 'performance'
        });
    }
}