import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["./*.stories.tsx"],
  addons:
    process.env.NORIAN_STORYBOOK_MCP === "1" ? ["@storybook/addon-mcp"] : [],
  typescript: { reactDocgen: "react-docgen" },
  viteFinal: async (config) => ({
    ...config,
    // The preview is exclusively client-rendered. RSC boundaries only apply in Next.
    plugins: [
      ...(config.plugins ?? []),
      {
        name: "storybook-client-preview",
        enforce: "pre",
        transform(code, id) {
          if (!/\.[cm]?[jt]sx?$/.test(id)) return;
          const client = code.replace(
            /^(\s*(?:["']use strict["'];?\s*)?)["']use client["'];?/,
            "$1",
          );
          if (client !== code) return { code: client, map: null };
        },
      },
    ],
    build: {
      ...config.build,
      rolldownOptions: {
        ...config.build?.rolldownOptions,
        output: {
          codeSplitting: {
            groups: [
              { name: "mantine", test: /node_modules\/@mantine\// },
              {
                name: "preview-api",
                maxSize: 480000,
                test: /storybook\/dist\/.*preview/,
              },
              { name: "storybook-runtime", test: /node_modules\/storybook\// },
            ],
          },
        },
      },
    },
    resolve: {
      ...config.resolve,
      alias: { "@": fileURLToPath(new URL("../../", import.meta.url)) },
    },
  }),
};
export default config;
