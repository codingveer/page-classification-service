#!/usr/bin/env node

/**
 * Test Report Generator for TAP output
 * Usage: npm run test:json && node scripts/test-report.js
 */

const fs = require('fs');
const path = require('path');

function generateTestReport() {
    const reportFile = path.join(__dirname, '..', 'test-results.json');

    if (!fs.existsSync(reportFile)) {
        console.log('❌ No test results found. Run: npm run test:json');
        return;
    }

    try {
        const results = JSON.parse(fs.readFileSync(reportFile, 'utf8'));

        console.log('\n🧪 TEST RESULTS SUMMARY');
        console.log('========================');

        if (results.ok) {
            console.log('✅ Overall Status: PASSED');
        } else {
            console.log('❌ Overall Status: FAILED');
        }

        console.log(`📊 Total Tests: ${results.count}`);
        console.log(`✅ Passed: ${results.pass}`);
        console.log(`❌ Failed: ${results.fail}`);
        console.log(`⏭️  Skipped: ${results.skip || 0}`);
        console.log(`⏱️  Duration: ${results.time}ms`);

        // Show failed tests
        if (results.fail > 0) {
            console.log('\n❌ FAILED TESTS:');
            console.log('================');

            // Parse through test details if available
            if (results.failures && results.failures.length > 0) {
                results.failures.forEach((failure, index) => {
                    console.log(`\n${index + 1}. ${failure.name || failure.fullname}`);
                    console.log(`   File: ${failure.tapError?.source?.file || 'Unknown'}`);
                    console.log(`   Line: ${failure.tapError?.source?.line || 'Unknown'}`);
                    console.log(`   Error: ${failure.diag?.message || failure.name}`);

                    if (failure.diag?.stack) {
                        console.log(`   Stack: ${failure.diag.stack.split('\n')[0]}`);
                    }
                });
            }
        }

        // Show coverage if available
        if (results.coverage) {
            console.log('\n📈 COVERAGE SUMMARY:');
            console.log('====================');
            Object.keys(results.coverage).forEach(type => {
                console.log(`${type}: ${results.coverage[type]}%`);
            });
        }

        console.log('\n');

    } catch (error) {
        console.error('❌ Error reading test results:', error.message);
    }
}

// Function to parse TAP output and extract failures
function parseTapOutput(tapOutput) {
    const lines = tapOutput.split('\n');
    const failures = [];
    let currentTest = null;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        // Match failed test lines
        if (line.match(/^not ok \d+/)) {
            const testName = line.replace(/^not ok \d+ - /, '');
            currentTest = {
                name: testName,
                line: i + 1,
                details: []
            };

            // Look for additional details in following lines
            for (let j = i + 1; j < lines.length && j < i + 10; j++) {
                const nextLine = lines[j].trim();
                if (nextLine.startsWith('# ') || nextLine.includes('compare:') || nextLine.includes('found:')) {
                    currentTest.details.push(nextLine);
                }
                if (nextLine.match(/^(ok|not ok) \d+/) || nextLine === '') {
                    break;
                }
            }

            failures.push(currentTest);
        }
    }

    return failures;
}

generateTestReport();