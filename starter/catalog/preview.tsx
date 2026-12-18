import "@mantine/core/styles.css";
import "@/styles/tokens.css";
import "@/app/globals.css";
import { MantineProvider } from "@mantine/core";
import type { Preview } from "@storybook/react-vite";
import { resolveTheme } from "@/styles/theme";
import {
  activeDesignStyle,
  designStyleIds,
  resolveDesign,
} from "@/styles/style-profiles";
const preview: Preview = {
  globalTypes: {
    scheme: { toolbar: { icon: "contrast", items: ["light", "dark"] } },
    profile: {
      toolbar: {
        icon: "paintbrush",
        items: [...designStyleIds],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { scheme: "light", profile: activeDesignStyle },
  loaders: [
    async ({ globals }) => {
      const { density, motion } = resolveDesign(globals.profile);
      document.documentElement.dataset.density = density;
      document.documentElement.dataset.motion = motion;
      return {};
    },
  ],
  decorators: [
    (Story, { globals }) => (
      <MantineProvider
        theme={resolveTheme(globals.profile)}
        forceColorScheme={globals.scheme}
      >
        <Story />
      </MantineProvider>
    ),
  ],
};
export default preview;
