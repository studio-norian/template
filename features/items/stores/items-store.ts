import { storageKey } from "@/config/storage";
import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import {
  itemFormSchema,
  persistedItemsSchema,
  type Item,
  type ItemFormValues,
  type PersistedItems,
} from "../schemas/item";

const browserStorage: StateStorage = {
  getItem: (name) =>
    typeof window === "undefined" ? null : window.localStorage.getItem(name),
  setItem: (name, value) => {
    if (typeof window !== "undefined") window.localStorage.setItem(name, value);
  },
  removeItem: (name) => {
    if (typeof window !== "undefined") window.localStorage.removeItem(name);
  },
};

function createItemId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

type ItemsState = {
  items: Item[];
  addItem: (values: ItemFormValues) => Item;
  updateItem: (id: string, values: ItemFormValues) => void;
  removeItem: (id: string) => void;
  clearItems: () => void;
};

export const useItemsStore = create<ItemsState>()(
  persist<ItemsState, [], [], PersistedItems>(
    (set, get) => {
      // persist writes after updating memory. Roll memory back if synchronous
      // localStorage writes fail, so the UI can retry without phantom records.
      const commitItems = (items: Item[]) => {
        const previous = get().items;
        try {
          set({ items });
        } catch (error) {
          try {
            set({ items: previous });
          } catch {
            // The rollback updates memory even when storage is still unavailable.
          }
          throw error;
        }
      };
      return {
        items: [],
        addItem: (values) => {
          const parsed = itemFormSchema.parse(values);
          const item: Item = {
            id: createItemId(),
            ...parsed,
          };

          commitItems([item, ...get().items]);
          return item;
        },
        updateItem: (id, values) => {
          const parsed = itemFormSchema.parse(values);

          commitItems(
            get().items.map((item) =>
              item.id === id ? { ...item, ...parsed } : item,
            ),
          );
        },
        removeItem: (id) =>
          commitItems(get().items.filter((item) => item.id !== id)),
        clearItems: () => commitItems([]),
      };
    },
    {
      name: storageKey("items"),
      version: 1,
      storage: createJSONStorage<PersistedItems>(() => browserStorage),
      partialize: (state) => ({ items: state.items }),
      merge: (persistedState, currentState) => {
        const parsed = persistedItemsSchema.safeParse(persistedState);

        return {
          ...currentState,
          items: parsed.success ? parsed.data.items : currentState.items,
        };
      },
      migrate: (persistedState) => {
        const parsed = persistedItemsSchema.safeParse(persistedState);

        return {
          items: parsed.success ? parsed.data.items : [],
        };
      },
    },
  ),
);
