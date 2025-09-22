/**
 * Global Teardown for Jest
 * Runs once after all tests complete
 */

export default async function globalTeardown() {
  console.log('🧹 Global test teardown starting...');
  
  // Clean up any global resources
  // (MongoDB Memory Server cleanup is handled by individual tests)
  
  console.log('✅ Global test teardown complete');
}
