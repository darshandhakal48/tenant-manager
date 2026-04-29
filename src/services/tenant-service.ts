"use server";

import { getCurrentPeriod } from "@/lib/utils";
import { getCurrentTenantPendingDue, listCurrentTenantPayments } from "@/repositories/payment-repository";
import { getCurrentTenantProfile } from "@/repositories/tenant-repository";

export async function calculateTenantDues() {
  const pendingDue = await getCurrentTenantPendingDue();
  return pendingDue;
}

export async function getTenantDashboardData() {
  const [tenant, payments, pendingDue] = await Promise.all([
    getCurrentTenantProfile(),
    listCurrentTenantPayments(),
    calculateTenantDues(),
  ]);

  const { month, year } = getCurrentPeriod();

  return {
    tenant,
    payments,
    pendingDue,
    period: { month, year },
  };
}
