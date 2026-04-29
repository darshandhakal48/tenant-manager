import { create } from "zustand";

type PaymentFiltersStore = {
  month: number | null;
  year: number | null;
  setMonth: (month: number | null) => void;
  setYear: (year: number | null) => void;
};

export const usePaymentFiltersStore = create<PaymentFiltersStore>((set) => ({
  month: null,
  year: null,
  setMonth: (month) => set({ month }),
  setYear: (year) => set({ year }),
}));
