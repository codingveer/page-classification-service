/**
 * Global Setup for Jest
 * Runs once before all tests
 */

import { configDotenv } from 'dotenv';
import path from 'path';

export default async function globalSetup() {
  console.log('🌍 Global test setup starting...');
  
  // Load test environment variables
  const envFile = path.join(__dirname, '../config/test.env');
  configDotenv({ path: envFile });
  
  // Set test environment
  process.env.NODE_ENV = 'test';
  
  console.log('✅ Global test setup complete');
}
