import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    coverage: {
      provider: "v8",
      include: [
        "{app,components,config,features,lib,providers,stores,styles}/**/*.{ts,tsx,mjs}",
      ],
      exclude: ["**/testing/**", "**/*.d.ts"],
    },
    environment: "jsdom",
    include: [
      "{app,components,features,lib,providers,stores}/**/testing/**/*.{test,spec}.{ts,tsx}",
    ],
    setupFiles: ["./testing/setup.ts"],
    clearMocks: true,
    restoreMocks: true,
  },
});
