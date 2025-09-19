export interface CacheService {
    get<T>(key: string): Promise<T | null>;
    set<T>(key: string, value: T, ttl?: number): Promise<void>;
    del(key: string): Promise<void>;
    clear(): Promise<void>;
    exists(key: string): Promise<boolean>;
    ttl(key: string): Promise<number>;
}

export interface LoggerService {
    debug(message: string, meta?: Record<string, any>): void;
    info(message: string, meta?: Record<string, any>): void;
    warn(message: string, meta?: Record<string, any>): void;
    error(message: string, error?: Error, meta?: Record<string, any>): void;
    performance(message: string, duration: number, meta?: Record<string, any>): void;
}

export interface MonitoringService {
    recordMetric(name: string, value: number, tags?: Record<string, string>): void;
    incrementCounter(name: string, tags?: Record<string, string>): void;
    recordTimer(name: string, duration: number, tags?: Record<string, string>): void;
    recordGauge(name: string, value: number, tags?: Record<string, string>): void;
}

export interface ValidationService<T> {
    validate(data: T): ValidationResult;
    validateAsync(data: T): Promise<ValidationResult>;
}

export interface ValidationResult {
    isValid: boolean;
    errors: ValidationError[];
}

export interface ValidationError {
    field: string;
    message: string;
    code: string;
}

export interface ConfigurationService {
    get<T>(key: string, defaultValue?: T): T;
    getAsync<T>(key: string, defaultValue?: T): Promise<T>;
    set<T>(key: string, value: T): void;
    reload(): Promise<void>;
}