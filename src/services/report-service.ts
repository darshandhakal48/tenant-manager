"use server";

import { exportBillsToExcel, exportMonthlySummaryPdf, exportPaymentsToExcel } from "@/repositories/report-repository";

export async function generatePaymentsExcelExport(month?: number, year?: number) {
  return exportPaymentsToExcel({
    ...(typeof month === "number" ? { month } : {}),
    ...(typeof year === "number" ? { year } : {}),
  });
}

export async function generateBillsExcelExport() {
  return exportBillsToExcel();
}

export async function generateMonthlyPdfExport(month?: number, year?: number) {
  return exportMonthlySummaryPdf({
    ...(typeof month === "number" ? { month } : {}),
    ...(typeof year === "number" ? { year } : {}),
  });
}
