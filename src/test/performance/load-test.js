/**
 * Performance and Load Testing Suite
 * Tests API performance under various load conditions
 */

const http = require('http');
const { performance } = require('perf_hooks');

class LoadTestRunner {
    constructor(options = {}) {
        this.baseUrl = options.baseUrl || 'http://localhost:3000';
        this.timeout = options.timeout || 30000;
        this.concurrency = options.concurrency || 10;
        this.duration = options.duration || 60000; // 1 minute
        this.rampUpTime = options.rampUpTime || 10000; // 10 seconds
    }

    async runTest(testName, testFunction, options = {}) {
        console.log(`\n🚀 Starting Performance Test: ${testName}`);
        console.log(`Concurrency: ${this.concurrency}, Duration: ${this.duration}ms`);

        const stats = {
            requests: 0,
            responses: 0,
            errors: 0,
            timeouts: 0,
            responseTimes: [],
            startTime: performance.now(),
            endTime: null
        };

        const workers = [];
        const startTime = Date.now();
        const endTime = startTime + this.duration;

        // Ramp up workers gradually
        for (let i = 0; i < this.concurrency; i++) {
            setTimeout(() => {
                workers.push(this.createWorker(testFunction, stats, endTime));
            }, (this.rampUpTime / this.concurrency) * i);
        }

        // Wait for test duration
        await new Promise(resolve => setTimeout(resolve, this.duration + this.rampUpTime));

        // Calculate results
        stats.endTime = performance.now();
        const duration = stats.endTime - stats.startTime;
        const rps = (stats.responses / duration) * 1000;
        const avgResponseTime = stats.responseTimes.reduce((a, b) => a + b, 0) / stats.responseTimes.length;
        const p95ResponseTime = this.calculatePercentile(stats.responseTimes, 95);
        const p99ResponseTime = this.calculatePercentile(stats.responseTimes, 99);
        const errorRate = (stats.errors / stats.requests) * 100;

        // Results
        console.log(`\n📊 Performance Test Results for ${testName}:`);
        console.log(`Total Requests: ${stats.requests}`);
        console.log(`Successful Responses: ${stats.responses}`);
        console.log(`Errors: ${stats.errors} (${errorRate.toFixed(2)}%)`);
        console.log(`Timeouts: ${stats.timeouts}`);
        console.log(`Requests per Second: ${rps.toFixed(2)}`);
        console.log(`Average Response Time: ${avgResponseTime.toFixed(2)}ms`);
        console.log(`95th Percentile: ${p95ResponseTime.toFixed(2)}ms`);
        console.log(`99th Percentile: ${p99ResponseTime.toFixed(2)}ms`);

        // Performance assertions
        const assertions = {
            rpsThreshold: options.rpsThreshold || 50,
            avgResponseTimeThreshold: options.avgResponseTimeThreshold || 1000,
            errorRateThreshold: options.errorRateThreshold || 5,
            p95Threshold: options.p95Threshold || 2000
        };

        console.log(`\n✅ Performance Assertions:`);
        this.assert(`RPS >= ${assertions.rpsThreshold}`, rps >= assertions.rpsThreshold, `${rps.toFixed(2)} RPS`);
        this.assert(`Avg Response Time <= ${assertions.avgResponseTimeThreshold}ms`, avgResponseTime <= assertions.avgResponseTimeThreshold, `${avgResponseTime.toFixed(2)}ms`);
        this.assert(`Error Rate <= ${assertions.errorRateThreshold}%`, errorRate <= assertions.errorRateThreshold, `${errorRate.toFixed(2)}%`);
        this.assert(`P95 <= ${assertions.p95Threshold}ms`, p95ResponseTime <= assertions.p95Threshold, `${p95ResponseTime.toFixed(2)}ms`);

        return stats;
    }

    async createWorker(testFunction, stats, endTime) {
        while (Date.now() < endTime) {
            try {
                stats.requests++;
                const startTime = performance.now();
                await testFunction();
                const responseTime = performance.now() - startTime;
                stats.responses++;
                stats.responseTimes.push(responseTime);
            } catch (error) {
                if (error.code === 'TIMEOUT') {
                    stats.timeouts++;
                } else {
                    stats.errors++;
                }
            }

            // Small delay to prevent overwhelming
            await new Promise(resolve => setTimeout(resolve, 10));
        }
    }

    calculatePercentile(arr, percentile) {
        const sorted = arr.slice().sort((a, b) => a - b);
        const index = Math.ceil((percentile / 100) * sorted.length) - 1;
        return sorted[index] || 0;
    }

    assert(description, condition, value) {
        const status = condition ? '✅' : '❌';
        console.log(`${status} ${description}: ${value}`);
        if (!condition) {
            process.exitCode = 1;
        }
    }

    async makeRequest(path, options = {}) {
        return new Promise((resolve, reject) => {
            const startTime = performance.now();
            const timeout = setTimeout(() => {
                const error = new Error('Request timeout');
                error.code = 'TIMEOUT';
                reject(error);
            }, this.timeout);

            const url = new URL(path, this.baseUrl);
            const requestOptions = {
                hostname: url.hostname,
                port: url.port || 3000,
                path: url.pathname + url.search,
                method: options.method || 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'User-Agent': 'Load-Test-Runner/1.0',
                    ...options.headers
                }
            };

            const req = http.request(requestOptions, (res) => {
                clearTimeout(timeout);
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    const responseTime = performance.now() - startTime;
                    resolve({
                        statusCode: res.statusCode,
                        headers: res.headers,
                        body: data,
                        responseTime
                    });
                });
            });

            req.on('error', (error) => {
                clearTimeout(timeout);
                reject(error);
            });

            if (options.body) {
                req.write(JSON.stringify(options.body));
            }
            req.end();
        });
    }
}

// Test Scenarios
async function runPerformanceTests() {
    const loadTester = new LoadTestRunner({
        baseUrl: process.env.TEST_BASE_URL || 'http://localhost:3000',
        concurrency: parseInt(process.env.LOAD_TEST_CONCURRENCY) || 10,
        duration: parseInt(process.env.LOAD_TEST_DURATION) || 30000,
    });

    try {
        // Test 1: Product Details API
        await loadTester.runTest(
            'Product Details API',
            async () => {
                await loadTester.makeRequest('/v1/pages?domain=carparts.com&uri=/brake-pads/test-sku&apikey=test');
            },
            {
                rpsThreshold: 20,
                avgResponseTimeThreshold: 1500,
                errorRateThreshold: 5,
                p95Threshold: 3000
            }
        );

        // Test 2: Product Search API
        await loadTester.runTest(
            'Product Search API',
            async () => {
                await loadTester.makeRequest('/v1/products?domain=carparts.com&q=brake+pads&apikey=test');
            },
            {
                rpsThreshold: 30,
                avgResponseTimeThreshold: 1000,
                errorRateThreshold: 3,
                p95Threshold: 2000
            }
        );

        // Test 3: Health Check
        await loadTester.runTest(
            'Health Check',
            async () => {
                await loadTester.makeRequest('/health');
            },
            {
                rpsThreshold: 100,
                avgResponseTimeThreshold: 100,
                errorRateThreshold: 1,
                p95Threshold: 200
            }
        );

        console.log('\n🎉 All performance tests completed!');
    } catch (error) {
        console.error('❌ Performance test failed:', error);
        process.exit(1);
    }
}

// Stress Test
async function runStressTest() {
    console.log('\n🔥 Starting Stress Test...');

    const stressTester = new LoadTestRunner({
        baseUrl: process.env.TEST_BASE_URL || 'http://localhost:3000',
        concurrency: 50,
        duration: 120000, // 2 minutes
    });

    await stressTester.runTest(
        'Stress Test - High Load',
        async () => {
            await stressTester.makeRequest('/v1/pages?domain=carparts.com&uri=/brake-pads/stress-test-sku&apikey=test');
        },
        {
            rpsThreshold: 10, // Lower expectations under stress
            avgResponseTimeThreshold: 3000,
            errorRateThreshold: 10,
            p95Threshold: 5000
        }
    );
}

// Spike Test
async function runSpikeTest() {
    console.log('\n⚡ Starting Spike Test...');

    // Sudden load increase
    const spikeTester = new LoadTestRunner({
        baseUrl: process.env.TEST_BASE_URL || 'http://localhost:3000',
        concurrency: 100,
        duration: 30000, // 30 seconds
        rampUpTime: 1000 // 1 second ramp up (spike)
    });

    await spikeTester.runTest(
        'Spike Test - Sudden Load',
        async () => {
            await spikeTester.makeRequest('/v1/pages?domain=carparts.com&uri=/brake-pads/spike-test-sku&apikey=test');
        },
        {
            rpsThreshold: 5, // Very low expectations for spike
            avgResponseTimeThreshold: 5000,
            errorRateThreshold: 20,
            p95Threshold: 10000
        }
    );
}

// Run tests based on command line arguments
async function main() {
    const testType = process.argv[2] || 'load';

    switch (testType) {
        case 'load':
            await runPerformanceTests();
            break;
        case 'stress':
            await runStressTest();
            break;
        case 'spike':
            await runSpikeTest();
            break;
        case 'all':
            await runPerformanceTests();
            await runStressTest();
            await runSpikeTest();
            break;
        default:
            console.log('Usage: node load-test.js [load|stress|spike|all]');
            process.exit(1);
    }
}

if (require.main === module) {
    main().catch(error => {
        console.error('Test runner failed:', error);
        process.exit(1);
    });
}

module.exports = { LoadTestRunner };