import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./",
});

const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
    "^nanoid$": "<rootDir>/node_modules/nanoid/index.cjs",
    "^nanoid/(.*)$": "<rootDir>/node_modules/nanoid/$1",
  },
  testMatch: ["**/__tests__/**/*.{ts,tsx}"],
  transformIgnorePatterns: [
    "/node_modules/(?!(nanoid)/)",
  ],
  collectCoverageFrom: [
    "app/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
    "lib/**/*.{ts,tsx}",
    "!**/*.d.ts",
    "!**/node_modules/**",
  ],
};

export default createJestConfig(config);
