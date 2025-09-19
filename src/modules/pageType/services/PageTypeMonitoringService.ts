import { ProductAggregatorLogger } from '../../../domain/contracts/ServiceContracts';
import { PageTypeCacheService, CacheMetadata } from './PageTypeCacheService';
import { PageTypeMemoryService, MemoryCacheStats } from './PageTypeMemoryService';
import { PageTypeDataService, DatabaseStats } from './PageTypeDataService';

/**
 * Monitoring and health check service for PageType cache system
 * Provides comprehensive monitoring, alerting, and performance metrics
 */
export class PageTypeMonitoringService {
    private monitoringInterval?: NodeJS.Timeout;
    private healthChecks: HealthCheckResult[] = [];
    private readonly MONITORING_INTERVAL = 60000; // 1 minute
    private readonly MAX_HEALTH_HISTORY = 100;

    constructor(
        private cacheService: PageTypeCacheService,
        private memoryService: PageTypeMemoryService,
        private dataService: PageTypeDataService,
        private logger: ProductAggregatorLogger
    ) {}

    /**
     * Start monitoring services
     */
    startMonitoring(): void {
        this.logger.info('Starting PageType monitoring service');

        this.monitoringInterval = setInterval(async () => {
            try {
                await this.performHealthCheck();
            } catch (error) {
                this.logger.error('Health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
            }
        }, this.MONITORING_INTERVAL);

        // Perform initial health check
        this.performHealthCheck().catch(error => {
            this.logger.warn('Initial health check failed', { error });
        });
    }

    /**
     * Stop monitoring services
     */
    stopMonitoring(): void {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = undefined;
        }

        this.logger.info('PageType monitoring service stopped');
    }

    /**
     * Perform comprehensive health check
     */
    async performHealthCheck(): Promise<HealthCheckResult> {
        const startTime = Date.now();
        const timestamp = new Date();

        try {
            // Check cache health
            const cacheHealth = await this.checkCacheHealth();

            // Check memory health
            const memoryHealth = await this.checkMemoryHealth();

            // Check database health
            const databaseHealth = await this.checkDatabaseHealth();

            // Calculate overall health
            const isHealthy = cacheHealth.isHealthy && memoryHealth.isHealthy && databaseHealth.isHealthy;

            const result: HealthCheckResult = {
                timestamp,
                isHealthy,
                duration: Date.now() - startTime,
                cache: cacheHealth,
                memory: memoryHealth,
                database: databaseHealth,
                alerts: this.generateAlerts(cacheHealth, memoryHealth, databaseHealth)
            };

            // Store health check result
            this.storeHealthCheck(result);

            // Log health status
            if (isHealthy) {
                this.logger.debug('Health check passed', {
                    duration: result.duration,
                    alerts: result.alerts.length
                });
            } else {
                this.logger.warn('Health check failed', {
                    duration: result.duration,
                    alerts: result.alerts
                });
            }

            return result;

        } catch (error) {
            const result: HealthCheckResult = {
                timestamp,
                isHealthy: false,
                duration: Date.now() - startTime,
                cache: { isHealthy: false, error: 'Health check failed' },
                memory: { isHealthy: false, error: 'Health check failed' },
                database: { isHealthy: false, error: 'Health check failed' },
                alerts: ['Health check system failure']
            };

            this.storeHealthCheck(result);
            this.logger.error('Health check system failure', { error: error instanceof Error ? error.message : 'Unknown error' });

            return result;
        }
    }

    /**
     * Check cache service health
     */
    private async checkCacheHealth(): Promise<CacheHealthCheck> {
        try {
            const stats = await this.cacheService.getStats();

            const isHealthy = stats.isHealthy && stats.metadata.totalRecords > 0;

            return {
                isHealthy,
                metadata: stats.metadata,
                recordCount: stats.metadata.totalRecords,
                lastPopulated: stats.metadata.populatedAt,
                memoryUsage: stats.metadata.memorySizeMB
            };

        } catch (error) {
            this.logger.error('Cache health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
            return {
                isHealthy: false,
                error: error instanceof Error ? error.message : 'Unknown cache error'
            };
        }
    }

    /**
     * Check memory service health
     */
    private async checkMemoryHealth(): Promise<MemoryHealthCheck> {
        try {
            const stats = this.memoryService.getMemoryStats();
            const efficiency = this.memoryService.getEfficiencyMetrics();

            const isHealthy = stats.memoryUtilization < 95 && efficiency.isOptimal;

            return {
                isHealthy,
                stats,
                efficiency,
                utilizationPercent: stats.memoryUtilization
            };

        } catch (error) {
            this.logger.error('Memory health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
            return {
                isHealthy: false,
                error: error instanceof Error ? error.message : 'Unknown memory error'
            };
        }
    }

    /**
     * Check database service health
     */
    private async checkDatabaseHealth(): Promise<DatabaseHealthCheck> {
        try {
            const validation = await this.dataService.validateDatabase();
            const stats = validation.isValid ? await this.dataService.getDatabaseStats() : null;

            return {
                isHealthy: validation.isValid && validation.hasData,
                validation,
                stats,
                recordCount: validation.recordCount
            };

        } catch (error) {
            this.logger.error('Database health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
            return {
                isHealthy: false,
                error: error instanceof Error ? error.message : 'Unknown database error'
            };
        }
    }

    /**
     * Generate alerts based on health check results
     */
    private generateAlerts(
        cache: CacheHealthCheck,
        memory: MemoryHealthCheck,
        database: DatabaseHealthCheck
    ): string[] {
        const alerts: string[] = [];

        // Cache alerts
        if (!cache.isHealthy) {
            alerts.push(`Cache unhealthy: ${cache.error || 'Unknown issue'}`);
        } else if (cache.recordCount === 0) {
            alerts.push('Cache is empty - no data available');
        }

        // Memory alerts
        if (!memory.isHealthy) {
            alerts.push(`Memory unhealthy: ${memory.error || 'Unknown issue'}`);
        } else if (memory.utilizationPercent && memory.utilizationPercent > 90) {
            alerts.push(`High memory usage: ${memory.utilizationPercent.toFixed(1)}%`);
        }

        // Database alerts
        if (!database.isHealthy) {
            alerts.push(`Database unhealthy: ${database.error || 'Unknown issue'}`);
        } else if (database.recordCount === 0) {
            alerts.push('Database has no PageType records');
        }

        // Cross-service alerts
        if (cache.isHealthy && database.isHealthy && cache.recordCount !== database.recordCount) {
            alerts.push(`Data mismatch: Cache(${cache.recordCount}) vs Database(${database.recordCount})`);
        }

        return alerts;
    }

    /**
     * Store health check result
     */
    private storeHealthCheck(result: HealthCheckResult): void {
        this.healthChecks.push(result);

        // Keep only recent health checks
        if (this.healthChecks.length > this.MAX_HEALTH_HISTORY) {
            this.healthChecks = this.healthChecks.slice(-this.MAX_HEALTH_HISTORY);
        }
    }

    /**
     * Get system performance metrics
     */
    getPerformanceMetrics(): PerformanceMetrics {
        const recentChecks = this.healthChecks.slice(-10); // Last 10 checks

        if (recentChecks.length === 0) {
            return {
                uptime: 0,
                averageResponseTime: 0,
                healthyChecks: 0,
                totalChecks: 0,
                errorRate: 0,
                alerts: []
            };
        }

        const healthyChecks = recentChecks.filter(check => check.isHealthy).length;
        const totalChecks = recentChecks.length;
        const averageResponseTime = recentChecks.reduce((sum, check) => sum + check.duration, 0) / totalChecks;

        // Calculate uptime based on monitoring interval
        const uptime = this.monitoringInterval ? Date.now() - (recentChecks[0]?.timestamp.getTime() || Date.now()) : 0;

        return {
            uptime,
            averageResponseTime: Math.round(averageResponseTime),
            healthyChecks,
            totalChecks,
            errorRate: ((totalChecks - healthyChecks) / totalChecks) * 100,
            alerts: recentChecks[recentChecks.length - 1]?.alerts || []
        };
    }

    /**
     * Get detailed system status
     */
    async getSystemStatus(): Promise<SystemStatus> {
        const latestHealthCheck = await this.performHealthCheck();
        const performance = this.getPerformanceMetrics();

        return {
            timestamp: new Date(),
            isOperational: latestHealthCheck.isHealthy,
            healthCheck: latestHealthCheck,
            performance,
            services: {
                cache: latestHealthCheck.cache.isHealthy,
                memory: latestHealthCheck.memory.isHealthy,
                database: latestHealthCheck.database.isHealthy
            }
        };
    }

    /**
     * Get health history
     */
    getHealthHistory(limit: number = 50): HealthCheckResult[] {
        return this.healthChecks.slice(-limit);
    }

    /**
     * Force cache refresh if needed
     */
    async refreshCacheIfNeeded(): Promise<boolean> {
        try {
            const cacheHealth = await this.checkCacheHealth();
            const databaseHealth = await this.checkDatabaseHealth();

            // Refresh if cache is unhealthy but database is healthy
            if (!cacheHealth.isHealthy && databaseHealth.isHealthy) {
                this.logger.info('Cache refresh needed - triggering refresh');

                // This would trigger a cache refresh
                // Implementation depends on your cache refresh mechanism
                return true;
            }

            return false;

        } catch (error) {
            this.logger.error('Failed to check if cache refresh is needed', { error: error instanceof Error ? error.message : 'Unknown error' });
            return false;
        }
    }

    /**
     * Cleanup resources
     */
    dispose(): void {
        this.stopMonitoring();
        this.healthChecks = [];
        this.logger.info('PageTypeMonitoringService disposed');
    }
}

/**
 * Type definitions for monitoring
 */
export interface HealthCheckResult {
    timestamp: Date;
    isHealthy: boolean;
    duration: number;
    cache: CacheHealthCheck;
    memory: MemoryHealthCheck;
    database: DatabaseHealthCheck;
    alerts: string[];
}

export interface CacheHealthCheck {
    isHealthy: boolean;
    metadata?: CacheMetadata;
    recordCount?: number;
    lastPopulated?: Date;
    memoryUsage?: number;
    error?: string;
}

export interface MemoryHealthCheck {
    isHealthy: boolean;
    stats?: MemoryCacheStats;
    efficiency?: any;
    utilizationPercent?: number;
    error?: string;
}

export interface DatabaseHealthCheck {
    isHealthy: boolean;
    validation?: any;
    stats?: DatabaseStats;
    recordCount?: number;
    error?: string;
}

export interface PerformanceMetrics {
    uptime: number;
    averageResponseTime: number;
    healthyChecks: number;
    totalChecks: number;
    errorRate: number;
    alerts: string[];
}

export interface SystemStatus {
    timestamp: Date;
    isOperational: boolean;
    healthCheck: HealthCheckResult;
    performance: PerformanceMetrics;
    services: {
        cache: boolean;
        memory: boolean;
        database: boolean;
    };
}