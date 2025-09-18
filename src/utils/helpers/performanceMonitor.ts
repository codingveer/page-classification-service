interface PerformanceMetric {
    operation: string;
    duration: number;
    timestamp: number;
    success: boolean;
    details?: any;
}

class PerformanceMonitor {
    private metrics: PerformanceMetric[] = [];
    private readonly maxMetrics = 1000; // Keep last 1000 metrics
    private readonly thresholds = {
        database: 1000, // 1 second
        external_api: 3000, // 3 seconds
        redis: 200, // 200ms
        rtpi: 2000 // 2 seconds
    };

    async measureOperation<T>(
        operation: string,
        category: keyof typeof this.thresholds,
        fn: () => Promise<T>
    ): Promise<T> {
        const startTime = performance.now();
        const timestamp = Date.now();
        let success = true;
        let result: T;
        let details: any = {};

        try {
            result = await fn();
        } catch (error) {
            success = false;
            details = { error: error.message };
            throw error;
        } finally {
            const duration = performance.now() - startTime;

            this.addMetric({
                operation,
                duration,
                timestamp,
                success,
                details
            });

            // Log slow operations
            if (duration > this.thresholds[category]) {
                console.warn(`[PerformanceMonitor] Slow ${category} operation: ${operation} took ${Math.round(duration)}ms`);
            }
        }

        return result!;
    }

    private addMetric(metric: PerformanceMetric): void {
        this.metrics.push(metric);

        // Keep only the most recent metrics
        if (this.metrics.length > this.maxMetrics) {
            this.metrics.shift();
        }
    }

    getMetrics(operation?: string, lastMinutes?: number): PerformanceMetric[] {
        let filteredMetrics = this.metrics;

        if (operation) {
            filteredMetrics = filteredMetrics.filter(m => m.operation === operation);
        }

        if (lastMinutes) {
            const cutoffTime = Date.now() - (lastMinutes * 60 * 1000);
            filteredMetrics = filteredMetrics.filter(m => m.timestamp > cutoffTime);
        }

        return filteredMetrics;
    }

    getStats(operation?: string, lastMinutes?: number): {
        count: number;
        successRate: number;
        avgDuration: number;
        p95Duration: number;
        p99Duration: number;
        slowestOperation: PerformanceMetric | null;
    } {
        const metrics = this.getMetrics(operation, lastMinutes);

        if (metrics.length === 0) {
            return {
                count: 0,
                successRate: 0,
                avgDuration: 0,
                p95Duration: 0,
                p99Duration: 0,
                slowestOperation: null
            };
        }

        const successCount = metrics.filter(m => m.success).length;
        const durations = metrics.map(m => m.duration).sort((a, b) => a - b);

        return {
            count: metrics.length,
            successRate: (successCount / metrics.length) * 100,
            avgDuration: durations.reduce((sum, d) => sum + d, 0) / durations.length,
            p95Duration: durations[Math.floor(durations.length * 0.95)] || 0,
            p99Duration: durations[Math.floor(durations.length * 0.99)] || 0,
            slowestOperation: metrics.reduce((slowest, current) =>
                !slowest || current.duration > slowest.duration ? current : slowest, null as PerformanceMetric | null)
        };
    }

    getAllStats(lastMinutes?: number): Record<string, any> {
        const allOperations = [...new Set(this.getMetrics(undefined, lastMinutes).map(m => m.operation))];
        const stats: Record<string, any> = {};

        for (const operation of allOperations) {
            stats[operation] = this.getStats(operation, lastMinutes);
        }

        return stats;
    }

    clearMetrics(): void {
        this.metrics = [];
    }
}

// Singleton instance
export const performanceMonitor = new PerformanceMonitor();

// Decorator for automatic performance monitoring
export function MonitorPerformance(operation: string, category: keyof typeof performanceMonitor['thresholds'] = 'external_api') {
    return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
        const method = descriptor.value;

        descriptor.value = function (...args: any[]) {
            return performanceMonitor.measureOperation(
                `${target.constructor.name}.${propertyName}`,
                category,
                () => method.apply(this, args)
            );
        };
    };
}