import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import { fileURLToPath } from "node:url";
import { componentPrivacyRule } from "./scripts/eslint/component-privacy.mjs";
import { designSystemRule } from "./scripts/eslint/design-system.mjs";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
    plugins: {
      project: {
        rules: {
          "component-privacy": componentPrivacyRule(
            fileURLToPath(new URL(".", import.meta.url)),
          ),
          "design-system": designSystemRule,
        },
      },
    },
    rules: { "project/component-privacy": "error" },
  },
  {
    files: [
      "app/**/*.{ts,tsx}",
      "components/**/*.{ts,tsx}",
      "features/**/*.{ts,tsx}",
      "providers/**/*.{ts,tsx}",
    ],
    ignores: ["**/testing/**"],
    rules: { "project/design-system": "error" },
  },
  {
    // Root recovery renders before Mantine providers and styles load; its inline
    // fallback styling is intentional.
    files: ["app/global-error.tsx"],
    rules: { "project/design-system": "off" },
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
    },
  },
  {
    files: [".agents/**/*.mjs"],
    rules: {
      // Snapshot scripts omit source bodies through object rest destructuring.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { ignoreRestSiblings: true },
      ],
    },
  },
  prettier,
  globalIgnores([
    ".factory/**",
    ".next/**",
    "out/**",
    "playwright-report/**",
    "test-results/**",
    "build/**",
    "next-env.d.ts",
    "src-tauri/target/**",
    "src-tauri/gen/**",
    // Reference examples are documentation, not application source.
    ".agents/skills/**/references/**",
  ]),
]);
