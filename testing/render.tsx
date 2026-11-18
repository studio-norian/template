import { MantineProvider } from "@mantine/core";
import {
  render as renderReact,
  type RenderOptions,
} from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { theme } from "@/styles/theme";

export function TestProvider({ children }: { children: ReactNode }) {
  return (
    <MantineProvider theme={theme} env="test" forceColorScheme="light">
      {children}
    </MantineProvider>
  );
}

export function render(
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) {
  return renderReact(ui, { wrapper: TestProvider, ...options });
}
