import { storageKey } from "@/config/storage";
import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import {
  defaultLanguage,
  isSupportedLanguage,
  type SupportedLanguage,
} from "@/lib/i18n";

// Preferences remain usable in memory if a WebView blocks storage or runs
// out of space. Resolve localStorage on each operation so the next change retries.
function withStorage<T>(operation: (storage: Storage) => T, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    return operation(window.localStorage);
  } catch {
    return fallback;
  }
}

const preferenceStorage: StateStorage = {
  getItem: (name) => withStorage((storage) => storage.getItem(name), null),
  setItem: (name, value) =>
    withStorage((storage) => storage.setItem(name, value), undefined),
  removeItem: (name) =>
    withStorage((storage) => storage.removeItem(name), undefined),
};

export type PreferencesState = {
  language: SupportedLanguage;
  sidebarCollapsed: boolean;
  setLanguage: (language: SupportedLanguage) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  resetPreferences: () => void;
};

type PersistedPreferences = Pick<
  PreferencesState,
  "language" | "sidebarCollapsed"
>;

export const usePreferencesStore = create<PreferencesState>()(
  persist<PreferencesState, [], [], PersistedPreferences>(
    (set) => ({
      language: defaultLanguage,
      sidebarCollapsed: false,
      setLanguage: (language) => set({ language }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      resetPreferences: () =>
        set({ language: defaultLanguage, sidebarCollapsed: false }),
    }),
    {
      name: storageKey("preferences"),
      version: 1,
      storage: createJSONStorage<PersistedPreferences>(() => preferenceStorage),
      partialize: (state) => ({
        language: state.language,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
      skipHydration: true,
      migrate: (persistedState) => {
        const saved = persistedState as
          Partial<PersistedPreferences> | undefined;

        return {
          language: isSupportedLanguage(saved?.language)
            ? saved.language
            : defaultLanguage,
          sidebarCollapsed:
            typeof saved?.sidebarCollapsed === "boolean"
              ? saved.sidebarCollapsed
              : false,
        };
      },
      merge: (persistedState, currentState) => {
        const saved = persistedState as
          Partial<PersistedPreferences> | undefined;

        return {
          ...currentState,
          language: isSupportedLanguage(saved?.language)
            ? saved.language
            : currentState.language,
          sidebarCollapsed:
            typeof saved?.sidebarCollapsed === "boolean"
              ? saved.sidebarCollapsed
              : currentState.sidebarCollapsed,
        };
      },
    },
  ),
);
