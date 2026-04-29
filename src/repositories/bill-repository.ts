"use server";

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { parseNumber } from "@/lib/utils";
import { requireRole } from "@/lib/auth";
import { bills, receipts } from "@/model";
import type { ActionState } from "@/services/action-types";
import { saveUploadedFile } from "@/services/storage-service";

export async function listBills() {
  await requireRole("admin");

  const rows = await db
    .select({
      id: bills.id,
      category: bills.category,
      amount: bills.amount,
      dueDate: bills.dueDate,
      paidDate: bills.paidDate,
      paid: bills.paid,
      note: bills.note,
      receiptPath: bills.receiptPath,
      receiptThumbnailPath: bills.receiptThumbnailPath,
      createdAt: bills.createdAt,
    })
    .from(bills)
    .orderBy(desc(bills.dueDate));

  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}

export async function createBillAction(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const session = await requireRole("admin");
    const category = String(formData.get("category")) as "electricity" | "gas" | "internet";
    const amount = parseNumber(String(formData.get("amount")));
    const dueDate = new Date(String(formData.get("dueDate")));
    const note = String(formData.get("note") ?? "");
    const paid = String(formData.get("paid") ?? "") === "on";

    if (Number.isNaN(dueDate.getTime())) {
      throw new Error("Bill due date is invalid.");
    }

    const receiptFile = formData.get("receipt") as File | null;
    let uploadResult: Awaited<ReturnType<typeof saveUploadedFile>> | null = null;

    if (receiptFile?.size) {
      uploadResult = await saveUploadedFile(receiptFile, category);
    }

    const [insertedBill] = await db
      .insert(bills)
      .values({
        category,
        amount: amount.toFixed(2),
        dueDate,
        paid,
        paidDate: paid ? new Date() : null,
        note,
        receiptPath: uploadResult?.filePath,
        receiptThumbnailPath: uploadResult?.thumbnailPath,
      })
      .returning({ id: bills.id });

    if (!insertedBill) {
      throw new Error("Unable to create bill.");
    }

    if (uploadResult) {
      await db.insert(receipts).values({
        category,
        filePath: uploadResult.filePath,
        thumbnailPath: uploadResult.thumbnailPath,
        mimeType: uploadResult.mimeType,
        periodMonth: String(dueDate.getMonth() + 1),
        periodYear: String(dueDate.getFullYear()),
        billId: insertedBill.id,
        createdByUserId: session.user.id,
      });
    }

    revalidatePath("/dashboard/admin/bills");
    revalidatePath("/dashboard/admin");
    return { success: true, message: "Bill created." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Failed to create bill." };
  }
}

export async function updateBillAction(
  billId: string,
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireRole("admin");
    const category = String(formData.get("category")) as "electricity" | "gas" | "internet";
    const amount = parseNumber(String(formData.get("amount")));
    const dueDate = new Date(String(formData.get("dueDate")));
    const note = String(formData.get("note") ?? "");
    const paid = String(formData.get("paid") ?? "") === "on";

    if (Number.isNaN(dueDate.getTime())) {
      throw new Error("Bill due date is invalid.");
    }

    await db
      .update(bills)
      .set({
        category,
        amount: amount.toFixed(2),
        dueDate,
        note,
        paid,
        paidDate: paid ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(bills.id, billId));

    revalidatePath("/dashboard/admin/bills");
    revalidatePath("/dashboard/admin");
    return { success: true, message: "Bill updated." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Failed to update bill." };
  }
}

export async function deleteBillAction(billId: string): Promise<ActionState> {
  try {
    await requireRole("admin");
    await db.delete(bills).where(eq(bills.id, billId));
    revalidatePath("/dashboard/admin/bills");
    revalidatePath("/dashboard/admin");
    return { success: true, message: "Bill deleted." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Failed to delete bill." };
  }
}
