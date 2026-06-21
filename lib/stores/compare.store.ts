import { create } from "zustand";

interface CompareState {
  selectedIds: string[];
  isModalOpen: boolean;
  toggleSelection: (id: string) => void;
  clearSelection: () => void;
  openModal: () => void;
  closeModal: () => void;
}

export const useCompareStore = create<CompareState>((set, get) => ({
  selectedIds: [],
  isModalOpen: false,

  toggleSelection: (id) => {
    const { selectedIds } = get();
    if (selectedIds.includes(id)) {
      set({ selectedIds: selectedIds.filter((item) => item !== id) });
    } else {
      if (selectedIds.length < 5) {
        set({ selectedIds: [...selectedIds, id] });
      }
    }
  },

  clearSelection: () => set({ selectedIds: [] }),
  openModal: () => set({ isModalOpen: true }),
  closeModal: () => set({ isModalOpen: false, selectedIds: [] }),
}));
