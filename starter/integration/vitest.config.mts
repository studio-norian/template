import { defineConfig } from "vitest/config";
export default defineConfig({
  test: { include: ["starter/integration/**/*.test.ts"], environment: "node" },
});
