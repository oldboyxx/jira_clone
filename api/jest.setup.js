// Jest setup file (optional)
// You can put global mocks, initializations, or test helpers here.

// Example: Mocking environment variables if needed for all tests
// process.env.JWT_SECRET = 'test-secret';
// process.env.JWT_EXPIRES_IN = '1m';

// For now, it can be empty. It's referenced in jest.config.js.
// If tests require specific global setup, add it here.

// It's good practice to ensure environment variables are set for tests
// if your code relies on them directly at import time (though auth.service.ts has defaults)
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-for-jest';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1m';
