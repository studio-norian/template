"use client";

import { useEffect, useState, type ReactNode } from "react";
import { localStorageColorSchemeManager, MantineProvider } from "@mantine/core";
import { useReducedMotion } from "@mantine/hooks";
import { Notifications } from "@mantine/notifications";
import { QueryClientProvider } from "@tanstack/react-query";
import { I18nextProvider } from "react-i18next";
import { enabled } from "@/lib/push/config";
import { themeKey } from "@/config/storage";
import { i18n } from "@/lib/i18n";
import { createQueryClient } from "@/lib/query/client";
import { usePreferencesStore } from "@/stores/preferences";
import { theme, uiTokens } from "@/styles/theme";
import { ProductProviders } from "./product-providers";
import { initialScheme } from "@/styles/brand";
import { LanguageSync } from "./language-sync";
import { FirebaseProvider } from "./firebase-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    let dispose: (() => void) | undefined;
    void import("@/lib/push/client").then(({ startPush }) => {
      if (!stopped) dispose = startPush((path) => window.location.assign(path));
    });
    return () => {
      stopped = true;
      dispose?.();
    };
  }, []);
  const [queryClient] = useState(createQueryClient);
  const reduceMotion = useReducedMotion();
  const [colorSchemeManager] = useState(() => {
    const manager = localStorageColorSchemeManager({ key: themeKey });
    return {
      ...manager,
      clear() {
        // Mantine handles blocked storage on get/set but not on clear.
        try {
          manager.clear();
        } catch {
          // The provider has already restored the product scheme in memory.
        }
      },
    };
  });
  useEffect(() => {
    void usePreferencesStore.persist?.rehydrate();
  }, []);

  return (
    <MantineProvider
      colorSchemeManager={colorSchemeManager}
      theme={theme}
      defaultColorScheme={initialScheme}
    >
      <Notifications
        position="bottom-right"
        limit={uiTokens.feedback.toastLimit}
        autoClose={uiTokens.feedback.toastAutoClose}
        transitionDuration={reduceMotion ? 0 : uiTokens.motion.normal}
      />

      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={queryClient}>
          <FirebaseProvider>
            <LanguageSync />
            <ProductProviders>{children}</ProductProviders>
          </FirebaseProvider>
        </QueryClientProvider>
      </I18nextProvider>
    </MantineProvider>
  );
}
