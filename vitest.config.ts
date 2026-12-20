import { defineConfig } from "vitest/config";
export default defineConfig({ test: { include: ["tests/**/*.test.ts"], testTimeout: 120000, coverage: { include: ["src/engine/**/*.ts"], exclude: ["src/engine/index.ts", "src/engine/simulate.ts"], reporter: ["text-summary", "text"] } } });
