import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.mjs", "tests/**/*.test.js"],
    environment: "node",
    globals: false,
    // Integration tests launch several Node processes per assertion. Windows
    // process startup and filesystem scanning take longer than on Linux.
    testTimeout: process.platform === "win32" ? 60000 : 15000,
    ...(process.platform === "win32" ? { maxWorkers: 2, hookTimeout: 120000 } : {})
  }
});
