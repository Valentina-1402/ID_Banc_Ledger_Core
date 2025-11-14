import type { Config } from 'jest';
import { join } from 'path';

const config: Config = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  moduleNameMapper: {
    '@ROOT/(.*)': `${join(__dirname, '$1')}`,
    'src/(.*)': `${join(__dirname, 'src/$1')}`,
    '@TEST/(.*)': `${join(__dirname, 'test/$1')}`,
  },
  resetMocks: true,
  restoreMocks: true,
  rootDir: './',
  testEnvironment: 'node',
  testPathIgnorePatterns: ['node_modules', 'dist'],
  testRegex: '.*\\.spec\\.ts$',
  testTimeout: 180000,
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  transformIgnorePatterns: ['^.+\\.js$'],
  verbose: true,
};

export default config;
