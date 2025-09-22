/**
 * Main Integration Test Entry Point
 * Refactored to use in-memory database for fast, reliable testing
 */

import { configDotenv } from 'dotenv';
const envFile = `.env.${process.env.NODE_ENV ?? 'test'}`;
configDotenv({ path: envFile });

// Import the refactored integration tests
import './test/integration/integration.test';
