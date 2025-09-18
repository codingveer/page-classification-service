interface CircuitBreakerConfig {
    failureThreshold: number;
    resetTimeout: number;
    monitoringPeriod: number;
}

enum CircuitState {
    CLOSED = 'CLOSED',
    OPEN = 'OPEN',
    HALF_OPEN = 'HALF_OPEN'
}

export class CircuitBreaker {
    private state: CircuitState = CircuitState.CLOSED;
    private failureCount: number = 0;
    private lastFailureTime: number = 0;
    private successCount: number = 0;
    private config: CircuitBreakerConfig;
    private serviceName: string;

    constructor(serviceName: string, config: Partial<CircuitBreakerConfig> = {}) {
        this.serviceName = serviceName;
        this.config = {
            failureThreshold: config.failureThreshold || 5,
            resetTimeout: config.resetTimeout || 60000, // 1 minute
            monitoringPeriod: config.monitoringPeriod || 60000 // 1 minute
        };
    }

    async execute<T>(operation: () => Promise<T>, fallback?: () => T): Promise<T | null> {
        if (this.state === CircuitState.OPEN) {
            if (this.shouldAttemptReset()) {
                this.state = CircuitState.HALF_OPEN;
            } else {
                console.warn(`[CircuitBreaker] ${this.serviceName} is OPEN - using fallback`);
                return fallback ? fallback() : null;
            }
        }

        try {
            const result = await operation();
            this.onSuccess();
            return result;
        } catch (error) {
            this.onFailure();

            console.warn(`[CircuitBreaker] ${this.serviceName} operation failed`);
            return fallback ? fallback() : null;
        }
    }

    private onSuccess(): void {
        this.failureCount = 0;
        if (this.state === CircuitState.HALF_OPEN) {
            this.state = CircuitState.CLOSED;
            console.info(`[CircuitBreaker] ${this.serviceName} recovered - circuit now CLOSED`);
        }
    }

    private onFailure(): void {
        this.failureCount++;
        this.lastFailureTime = Date.now();

        if (this.failureCount >= this.config.failureThreshold) {
            this.state = CircuitState.OPEN;
            console.error(`[CircuitBreaker] ${this.serviceName} failed ${this.failureCount} times - circuit now OPEN`);
        }
    }

    private shouldAttemptReset(): boolean {
        return Date.now() - this.lastFailureTime >= this.config.resetTimeout;
    }

    getState(): string {
        return this.state;
    }

    getStats(): object {
        return {
            state: this.state,
            failureCount: this.failureCount,
            lastFailureTime: this.lastFailureTime,
            serviceName: this.serviceName
        };
    }
}

// Singleton circuit breakers for common services
export const rtpiCircuitBreaker = new CircuitBreaker('RTPI', {
    failureThreshold: 3,
    resetTimeout: 30000, // 30 seconds
});

export const inventoryCircuitBreaker = new CircuitBreaker('Inventory', {
    failureThreshold: 5,
    resetTimeout: 60000, // 1 minute
});

export const imageServiceCircuitBreaker = new CircuitBreaker('ImageService', {
    failureThreshold: 5,
    resetTimeout: 45000, // 45 seconds
});

export const reviewServiceCircuitBreaker = new CircuitBreaker('ReviewService', {
    failureThreshold: 3,
    resetTimeout: 60000, // 1 minute
});