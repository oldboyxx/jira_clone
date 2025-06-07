module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleDirectories: ['node_modules', 'src'], // To allow absolute imports from 'src' like 'entities/User'
  moduleNameMapper: {
    // If you have path aliases in tsconfig.json, map them here
    // Example: '^@entities/(.*)$': '<rootDir>/src/entities/$1',
    // Based on previous files, it seems like direct paths from 'src' (e.g. 'entities', 'errors') are used.
    // Let's adjust if needed based on actual import paths in service/tests.
    // For now, the moduleDirectories setting might be sufficient.
    '^entities$': '<rootDir>/src/entities',
    '^dtos/(.*)$': '<rootDir>/src/dtos/$1',
    '^errors$': '<rootDir>/src/errors',
    // Add other mappings if test run fails on module resolution
  },
  setupFilesAfterEnv: ['./jest.setup.js'], // Optional: for global test setup
};
