/**
 * Jest Setup File
 * Configures test environment before each test
 */

import { configDotenv } from 'dotenv';
import path from 'path';

// Load test environment variables
const envFile = path.join(__dirname, '../config/test.env');
configDotenv({ path: envFile });

// Set test environment
process.env.NODE_ENV = 'test';

// Suppress console.log during tests unless DEBUG is set
if (!process.env.DEBUG) {
  const originalLog = console.log;
  console.log = (...args) => {
    if (args[0] && typeof args[0] === 'string' && args[0].includes('🚀')) {
      originalLog(...args);
    }
  };
}
