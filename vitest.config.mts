import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    environment: "jsdom",
    include: [
      "{app,components,features,lib,providers,stores}/**/testing/**/*.{test,spec}.{ts,tsx}",
    ],
    setupFiles: ["./testing/setup.ts"],
    clearMocks: true,
    restoreMocks: true,
  },
});
