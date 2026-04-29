"use server";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { requireAnyRole } from "@/lib/auth";
import { receipts } from "@/model";

export async function listReceipts() {
  await requireAnyRole(["admin", "tenant"]);

  return db
    .select({
      id: receipts.id,
      category: receipts.category,
      filePath: receipts.filePath,
      thumbnailPath: receipts.thumbnailPath,
      mimeType: receipts.mimeType,
      periodMonth: receipts.periodMonth,
      periodYear: receipts.periodYear,
      paymentId: receipts.paymentId,
      billId: receipts.billId,
      createdAt: receipts.createdAt,
    })
    .from(receipts)
    .orderBy(desc(receipts.createdAt));
}

export async function listMonthlyReceiptArchive() {
  const rows = await listReceipts();

  return rows.reduce<Record<string, typeof rows>>((accumulator, row) => {
    const key = `${row.periodYear}-${row.periodMonth.padStart(2, "0")}`;
    const current = accumulator[key] ?? [];
    accumulator[key] = [...current, row];
    return accumulator;
  }, {});
}

export async function listReceiptsByPayment(paymentId: string) {
  await requireAnyRole(["admin", "tenant"]);

  return db
    .select()
    .from(receipts)
    .where(and(eq(receipts.paymentId, paymentId), eq(receipts.category, "rent")))
    .orderBy(desc(receipts.createdAt));
}
