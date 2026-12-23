import { defineConfig, globalIgnores } from "eslint/config";
import next from "@next/eslint-plugin-next";
import ts from "typescript-eslint";
import react from "@eslint-react/eslint-plugin";
import hooks from "eslint-plugin-react-hooks";
import a11y from "eslint-plugin-jsx-a11y-x";
import imports from "eslint-plugin-import-x";
import prettier from "eslint-config-prettier/flat";
import { fileURLToPath } from "node:url";
import { componentPrivacyRule } from "./scripts/eslint/component-privacy.mjs";
import { designSystemRule } from "./scripts/eslint/design-system.mjs";

export default defineConfig([
  ...ts.configs.recommended,
  next.configs["core-web-vitals"],
  hooks.configs.flat.recommended,
  {
    files: ["**/*.{jsx,tsx,js,ts}"],
    extends: [react.configs.recommended],
    plugins: { "jsx-a11y": a11y, "import-x": imports },
    rules: {
      "import-x/no-anonymous-default-export": "error",
      "jsx-a11y/alt-text": ["error", { elements: ["img"], img: ["Image"] }],
      "jsx-a11y/aria-props": "error",
      "jsx-a11y/aria-proptypes": "error",
      "jsx-a11y/aria-unsupported-elements": "error",
      "jsx-a11y/role-has-required-aria-props": "error",
      "jsx-a11y/role-supports-aria-props": "error",
    },
  },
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
      "**/*.{jsx,tsx}",
      "app/**/*.{ts,tsx}",
      "components/**/*.{ts,tsx}",
      "features/**/*.{ts,tsx}",
      "providers/**/*.{ts,tsx}",
    ],
    ignores: ["**/testing/**"],
    rules: { "project/design-system": "error" },
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
    },
  },
  {
    files: ["styles/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "Property[key.name=/^(style|styles|sx|css|vars)$/], Property[key.value=/^(style|styles|sx|css|vars)$/]",
          message: "Use classNames with CSS Modules for theme component slots.",
        },
      ],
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
    ".next/**",
    ".ui-audit/**",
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
