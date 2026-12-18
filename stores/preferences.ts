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

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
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
      storage: createJSONStorage<PersistedPreferences>(() =>
        typeof window === "undefined" ? noopStorage : window.localStorage,
      ),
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
