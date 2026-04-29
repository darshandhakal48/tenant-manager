"use client";

import { useMemo } from "react";
import { usePaymentFiltersStore } from "@/stores/payment-filters-store";

export type PaymentListItem = {
  id: string;
  amount: number;
  periodMonth: number;
  periodYear: number;
  paymentDate: Date;
};

export function usePayments(payments: PaymentListItem[]) {
  const { month, year } = usePaymentFiltersStore();

  return useMemo(() => {
    return payments.filter((payment) => {
      if (month !== null && payment.periodMonth !== month) {
        return false;
      }

      if (year !== null && payment.periodYear !== year) {
        return false;
      }

      return true;
    });
  }, [month, payments, year]);
}
