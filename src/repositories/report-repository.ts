"use server";

import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { requireRole } from "@/lib/auth";
import { toBase64 } from "@/lib/utils";
import { listBills } from "@/repositories/bill-repository";
import { listAllPayments } from "@/repositories/payment-repository";

type ExportFilters = {
  month?: number;
  year?: number;
};

function matchPeriod(periodMonth: number, periodYear: number, filters: ExportFilters): boolean {
  if (filters.month && periodMonth !== filters.month) {
    return false;
  }

  if (filters.year && periodYear !== filters.year) {
    return false;
  }

  return true;
}

export async function exportPaymentsToExcel(filters: ExportFilters = {}) {
  await requireRole("admin");
  const rows = await listAllPayments();

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Payments");

  worksheet.columns = [
    { header: "Tenant", key: "tenantName", width: 24 },
    { header: "Amount", key: "amount", width: 14 },
    { header: "Date", key: "paymentDate", width: 18 },
    { header: "Month", key: "periodMonth", width: 10 },
    { header: "Year", key: "periodYear", width: 10 },
    { header: "Fortnight", key: "fortnight", width: 12 },
  ];

  rows
    .filter((row) => matchPeriod(row.periodMonth, row.periodYear, filters))
    .forEach((row) => {
      worksheet.addRow({
        tenantName: row.tenantName,
        amount: row.amount,
        paymentDate: row.paymentDate.toISOString().slice(0, 10),
        periodMonth: row.periodMonth,
        periodYear: row.periodYear,
        fortnight: row.fortnight,
      });
    });

  const buffer = await workbook.xlsx.writeBuffer();
  return toBase64(new Uint8Array(buffer));
}

export async function exportBillsToExcel() {
  await requireRole("admin");
  const rows = await listBills();

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Bills");

  worksheet.columns = [
    { header: "Category", key: "category", width: 18 },
    { header: "Amount", key: "amount", width: 14 },
    { header: "Due Date", key: "dueDate", width: 16 },
    { header: "Paid", key: "paid", width: 10 },
    { header: "Paid Date", key: "paidDate", width: 16 },
    { header: "Note", key: "note", width: 36 },
  ];

  rows.forEach((row) => {
    worksheet.addRow({
      category: row.category,
      amount: row.amount,
      dueDate: row.dueDate.toISOString().slice(0, 10),
      paid: row.paid ? "Yes" : "No",
      paidDate: row.paidDate ? row.paidDate.toISOString().slice(0, 10) : "-",
      note: row.note ?? "",
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return toBase64(new Uint8Array(buffer));
}

export async function exportMonthlySummaryPdf(filters: ExportFilters = {}) {
  await requireRole("admin");
  const paymentRows = await listAllPayments();
  const billRows = await listBills();
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Monthly Rental Summary", 14, 18);
  doc.setFontSize(11);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 26);

  const filteredPayments = paymentRows.filter((row) => matchPeriod(row.periodMonth, row.periodYear, filters));

  autoTable(doc, {
    head: [["Tenant", "Amount", "Date", "Period"]],
    body: filteredPayments.map((row) => [
      row.tenantName,
      row.amount.toFixed(2),
      row.paymentDate.toISOString().slice(0, 10),
      `${row.periodMonth}/${row.periodYear} - F${row.fortnight}`,
    ]),
    startY: 32,
  });

  const filteredBills = billRows.filter((row) => {
    const month = row.dueDate.getMonth() + 1;
    const year = row.dueDate.getFullYear();
    return matchPeriod(month, year, filters);
  });

  autoTable(doc, {
    head: [["Category", "Amount", "Due Date", "Paid"]],
    body: filteredBills.map((row) => [
      row.category,
      row.amount.toFixed(2),
      row.dueDate.toISOString().slice(0, 10),
      row.paid ? "Yes" : "No",
    ]),
    startY: (doc as jsPDF & { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY
      ? ((doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY ?? 42) + 12
      : 42,
  });

  return doc.output("datauristring").replace("data:application/pdf;filename=generated.pdf;base64,", "");
}
