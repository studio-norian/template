import { create } from "zustand";

type ItemsUiState = {
  search: string;
  selectedItemId: string | null;
  setSearch: (search: string) => void;
  selectItem: (id: string) => void;
  clearSelection: () => void;
};

export const useItemsUiStore = create<ItemsUiState>((set) => ({
  search: "",
  selectedItemId: null,
  setSearch: (search) => set({ search }),
  selectItem: (selectedItemId) => set({ selectedItemId }),
  clearSelection: () => set({ selectedItemId: null }),
}));
