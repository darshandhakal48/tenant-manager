"use server";

import { getCurrentPeriod } from "@/lib/utils";
import { listBills } from "@/repositories/bill-repository";
import { listAllPayments, listMissingPaymentsForPeriod } from "@/repositories/payment-repository";
import { listTenantsWithCurrentDue } from "@/repositories/tenant-repository";

export async function getAdminDashboardData() {
  const { month, year } = getCurrentPeriod();

  const [payments, bills, tenantsWithDue, missingPayments] = await Promise.all([
    listAllPayments(),
    listBills(),
    listTenantsWithCurrentDue(),
    listMissingPaymentsForPeriod(month, year),
  ]);

  const totalCollectedThisMonth = payments
    .filter((payment) => payment.periodMonth === month && payment.periodYear === year)
    .reduce((sum, payment) => sum + payment.amount, 0);

  const upcomingBills = bills.filter((bill) => !bill.paid);

  return {
    month,
    year,
    totalCollectedThisMonth,
    tenantsWithDue,
    upcomingBills,
    missingPayments,
    recentPayments: payments.slice(0, 8),
  };
}
