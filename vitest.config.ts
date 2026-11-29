import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { environment: "node", include: ["src/**/*.test.ts", "tests/**/*.test.ts"], testTimeout: 30_000, hookTimeout: 60_000, env: { PGLITE_DIR: "memory://", AUTH_SECRET: "test-secret-test-secret-test-secret-123", NODE_ENV: "test" } },
});
