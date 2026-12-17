module.exports = {
  testEnvironment: 'jsdom',
  testEnvironmentOptions: { customExportConditions: ['node', 'node-addons'], url: 'http://localhost/' },
  setupFiles: ['./tests/polyfills.cjs'],
  setupFilesAfterEnv: ['./tests/setup.js'],
  // Evita que Jest cargue dos copias de los módulos internos de Apollo.
  moduleNameMapper: { '^@apollo/client$': '@apollo/client/apollo-client.cjs' },
  testMatch: ['<rootDir>/tests/**/*.test.jsx'],
  transform: { '^.+\\.[cm]?[jt]sx?$': 'babel-jest' },
  transformIgnorePatterns: ['/node_modules/(?!(until-async|@bundled-es-modules)/)'],
  collectCoverageFrom: ['src/**/*.{js,jsx}'],
  coverageThreshold: { global: { statements: 71, functions: 71, lines: 71 } },
};
