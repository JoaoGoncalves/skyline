import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type BasketState = {
  selected: Record<number, boolean>;
  toggle: (flightId: number) => void;
  clear: () => void;
};

export const useBasket = create<BasketState>()(
  persist(
    (set) => ({
      selected: {},
      toggle: (flightId) =>
        set((state) => ({
          selected: {
            ...state.selected,
            [flightId]: !state.selected[flightId],
          },
        })),
      clear: () => set({ selected: {} }),
    }),
    { 
        name: "skyline.basket-store" ,
        storage: createJSONStorage(() => localStorage),
    },
  ),
);

export const selectSelectedCount = (state: BasketState) =>
  Object.values(state.selected).filter(Boolean).length;
