import { productDesign } from "@/styles/style-profiles";
import { initialScheme } from "@/styles/brand";
import brand from "@/config/brand.json";
import { themeKey } from "@/config/storage";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "@/styles/tokens.css";
import "./globals.css";
import "@/styles/brand.css";
import { AppProviders } from "@/providers/app-providers";
import { messages, defaultLanguage } from "@/config/languages";

export const metadata: Metadata = {
  applicationName: messages.app.name,
  title: { default: messages.app.name, template: `%s | ${messages.app.name}` },
  description: brand.description || messages.home.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      data-palette={
        "palette" in brand &&
        typeof brand.palette === "string" &&
        brand.palette !== "default"
          ? brand.palette
          : undefined
      }
      data-profile={productDesign.profile}
      data-density={productDesign.density}
      data-motion={productDesign.motion}
      lang={defaultLanguage}
      {...mantineHtmlProps}
    >
      <head>
        <ColorSchemeScript
          localStorageKey={themeKey}
          defaultColorScheme={initialScheme}
        />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
