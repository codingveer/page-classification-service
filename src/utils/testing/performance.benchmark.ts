import axios from 'axios';
import { performanceMonitor } from '../helpers/performanceMonitor';

interface BenchmarkConfig {
    baseUrl: string;
    endpoints: BenchmarkEndpoint[];
    concurrency: number;
    totalRequests: number;
    warmupRequests?: number;
}

interface BenchmarkEndpoint {
    path: string;
    method: 'GET' | 'POST';
    headers?: Record<string, string>;
    body?: any;
    description: string;
}

interface BenchmarkResult {
    endpoint: string;
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
    minResponseTime: number;
    maxResponseTime: number;
    p95ResponseTime: number;
    p99ResponseTime: number;
    requestsPerSecond: number;
    errors: Array<{ status: number; count: number; message: string }>;
}

export class PerformanceBenchmark {
    private config: BenchmarkConfig;
    private results: BenchmarkResult[] = [];

    constructor(config: BenchmarkConfig) {
        this.config = config;
    }

    async runBenchmark(): Promise<{
        summary: {
            totalEndpoints: number;
            totalRequests: number;
            totalTime: number;
            overallSuccessRate: number;
            averageRps: number;
        };
        endpoints: BenchmarkResult[];
    }> {
        console.info(`[Benchmark] Starting performance benchmark for ${this.config.endpoints.length} endpoints`);
        console.info(`[Benchmark] Config: ${this.config.totalRequests} requests, ${this.config.concurrency} concurrency`);

        const startTime = Date.now();

        for (const endpoint of this.config.endpoints) {
            console.info(`[Benchmark] Testing endpoint: ${endpoint.description}`);

            // Warmup requests
            if (this.config.warmupRequests && this.config.warmupRequests > 0) {
                await this.runWarmup(endpoint);
            }

            // Actual benchmark
            const result = await this.benchmarkEndpoint(endpoint);
            this.results.push(result);

            console.info(`[Benchmark] ${endpoint.path}: ${result.requestsPerSecond.toFixed(2)} RPS, ${result.averageResponseTime.toFixed(2)}ms avg`);
        }

        const totalTime = Date.now() - startTime;
        const summary = this.calculateSummary(totalTime);

        console.info(`[Benchmark] Completed in ${(totalTime / 1000).toFixed(2)}s`);
        console.info(`[Benchmark] Overall: ${summary.averageRps.toFixed(2)} RPS, ${summary.overallSuccessRate.toFixed(2)}% success rate`);

        return {
            summary,
            endpoints: this.results
        };
    }

    private async runWarmup(endpoint: BenchmarkEndpoint): Promise<void> {
        console.info(`[Benchmark] Warming up ${endpoint.path} with ${this.config.warmupRequests} requests`);

        const warmupPromises = Array.from({ length: this.config.warmupRequests! }, () =>
            this.makeRequest(endpoint)
                .catch(() => {}) // Ignore warmup errors
        );

        await Promise.all(warmupPromises);

        // Wait a bit after warmup
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    private async benchmarkEndpoint(endpoint: BenchmarkEndpoint): Promise<BenchmarkResult> {
        const responses: Array<{ success: boolean; responseTime: number; status?: number; error?: string }> = [];
        const batchSize = this.config.concurrency;
        const totalBatches = Math.ceil(this.config.totalRequests / batchSize);

        for (let batch = 0; batch < totalBatches; batch++) {
            const requestsInBatch = Math.min(batchSize, this.config.totalRequests - (batch * batchSize));

            const batchPromises = Array.from({ length: requestsInBatch }, async () => {
                const startTime = Date.now();
                try {
                    const response = await this.makeRequest(endpoint);
                    return {
                        success: true,
                        responseTime: Date.now() - startTime,
                        status: response.status
                    };
                } catch (error: any) {
                    return {
                        success: false,
                        responseTime: Date.now() - startTime,
                        status: error.response?.status || 0,
                        error: error.message
                    };
                }
            });

            const batchResults = await Promise.all(batchPromises);
            responses.push(...batchResults);

            // Small delay between batches to avoid overwhelming the server
            if (batch < totalBatches - 1) {
                await new Promise(resolve => setTimeout(resolve, 10));
            }
        }

        return this.analyzeResults(endpoint, responses);
    }

    private async makeRequest(endpoint: BenchmarkEndpoint): Promise<any> {
        const url = `${this.config.baseUrl}${endpoint.path}`;

        const config = {
            method: endpoint.method,
            url,
            headers: endpoint.headers || {},
            timeout: 10000, // 10 second timeout
            ...(endpoint.body && { data: endpoint.body })
        };

        return axios(config);
    }

    private analyzeResults(endpoint: BenchmarkEndpoint, responses: Array<{ success: boolean; responseTime: number; status?: number; error?: string }>): BenchmarkResult {
        const successfulResponses = responses.filter(r => r.success);
        const failedResponses = responses.filter(r => !r.success);

        const responseTimes = responses.map(r => r.responseTime).sort((a, b) => a - b);

        const errorCounts = new Map<string, { status: number; count: number; message: string }>();
        failedResponses.forEach(response => {
            const key = `${response.status}_${response.error}`;
            const existing = errorCounts.get(key);
            if (existing) {
                existing.count++;
            } else {
                errorCounts.set(key, {
                    status: response.status || 0,
                    count: 1,
                    message: response.error || 'Unknown error'
                });
            }
        });

        const totalTime = Math.max(...responseTimes) - Math.min(...responseTimes) + responseTimes[0];
        const requestsPerSecond = responses.length / (totalTime / 1000);

        return {
            endpoint: endpoint.path,
            totalRequests: responses.length,
            successfulRequests: successfulResponses.length,
            failedRequests: failedResponses.length,
            averageResponseTime: responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length,
            minResponseTime: responseTimes[0] || 0,
            maxResponseTime: responseTimes[responseTimes.length - 1] || 0,
            p95ResponseTime: responseTimes[Math.floor(responseTimes.length * 0.95)] || 0,
            p99ResponseTime: responseTimes[Math.floor(responseTimes.length * 0.99)] || 0,
            requestsPerSecond,
            errors: Array.from(errorCounts.values())
        };
    }

    private calculateSummary(totalTime: number): {
        totalEndpoints: number;
        totalRequests: number;
        totalTime: number;
        overallSuccessRate: number;
        averageRps: number;
    } {
        const totalRequests = this.results.reduce((sum, result) => sum + result.totalRequests, 0);
        const totalSuccessful = this.results.reduce((sum, result) => sum + result.successfulRequests, 0);
        const totalRps = this.results.reduce((sum, result) => sum + result.requestsPerSecond, 0);

        return {
            totalEndpoints: this.results.length,
            totalRequests,
            totalTime,
            overallSuccessRate: (totalSuccessful / totalRequests) * 100,
            averageRps: totalRps / this.results.length
        };
    }
}

// Predefined benchmark configurations
export const PAS_BENCHMARK_CONFIG: BenchmarkConfig = {
    baseUrl: 'http://localhost:5000',
    concurrency: 10,
    totalRequests: 100,
    warmupRequests: 10,
    endpoints: [
        {
            path: '/health',
            method: 'GET',
            description: 'Health check endpoint'
        },
        {
            path: '/v3/pageType?request_url=/brake-pads',
            method: 'GET',
            description: 'PageType API - Parts page'
        },
        {
            path: '/v2/product?sku=TBK1234',
            method: 'GET',
            description: 'Product API - Single product'
        },
        {
            path: '/v3/pages?request_url=/2020-honda-civic-brake-pads',
            method: 'GET',
            description: 'Pages API - YMM Parts page'
        }
    ]
};

// Simple benchmark runner for testing
export async function runQuickBenchmark(): Promise<void> {
    const benchmark = new PerformanceBenchmark({
        ...PAS_BENCHMARK_CONFIG,
        totalRequests: 50,
        concurrency: 5
    });

    try {
        const results = await benchmark.runBenchmark();
        console.log('\n=== BENCHMARK RESULTS ===');
        console.log(JSON.stringify(results, null, 2));
    } catch (error) {
        console.error('Benchmark failed:', error);
    }
}