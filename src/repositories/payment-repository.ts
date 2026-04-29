"use server";

import { and, desc, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentPeriod, parseInteger, parseNumber } from "@/lib/utils";
import { requireAnyRole, requireRole, requireSession } from "@/lib/auth";
import { payments, receipts, tenants } from "@/model";
import type { ActionState } from "@/services/action-types";
import { saveUploadedFile } from "@/services/storage-service";

export async function listAllPayments() {
  await requireRole("admin");

  const rows = await db
    .select({
      id: payments.id,
      tenantId: payments.tenantId,
      amount: payments.amount,
      paymentDate: payments.paymentDate,
      periodMonth: payments.periodMonth,
      periodYear: payments.periodYear,
      fortnight: payments.fortnight,
      note: payments.note,
      receiptPath: payments.receiptPath,
      createdAt: payments.createdAt,
      tenantName: tenants.displayName,
    })
    .from(payments)
    .innerJoin(tenants, eq(tenants.id, payments.tenantId))
    .orderBy(desc(payments.paymentDate));

  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}

export async function listCurrentTenantPayments() {
  const session = await requireRole("tenant");
  const [tenant] = await db.select({ id: tenants.id }).from(tenants).where(eq(tenants.userId, session.user.id)).limit(1);

  if (!tenant) {
    throw new Error("Tenant not found.");
  }

  const rows = await db
    .select({
      id: payments.id,
      tenantId: payments.tenantId,
      amount: payments.amount,
      paymentDate: payments.paymentDate,
      periodMonth: payments.periodMonth,
      periodYear: payments.periodYear,
      fortnight: payments.fortnight,
      note: payments.note,
      receiptPath: payments.receiptPath,
      receiptThumbnailPath: payments.receiptThumbnailPath,
      createdAt: payments.createdAt,
    })
    .from(payments)
    .where(eq(payments.tenantId, tenant.id))
    .orderBy(desc(payments.paymentDate));

  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}

export async function getCurrentTenantPendingDue() {
  const session = await requireRole("tenant");

  const [tenant] = await db
    .select({
      id: tenants.id,
      rentShare: tenants.rentShare,
    })
    .from(tenants)
    .where(eq(tenants.userId, session.user.id))
    .limit(1);

  if (!tenant) {
    throw new Error("Tenant not found.");
  }

  const { month, year } = getCurrentPeriod();
  const [currentMonthPayment] = await db
    .select({
      total: sql<string>`COALESCE(SUM(${payments.amount}), 0)`,
    })
    .from(payments)
    .where(and(eq(payments.tenantId, tenant.id), eq(payments.periodMonth, month), eq(payments.periodYear, year)));

  const expectedMonthTotal = Number(tenant.rentShare);
  const paid = Number(currentMonthPayment?.total ?? "0");

  return {
    expected: expectedMonthTotal,
    paid,
    pending: Math.max(expectedMonthTotal - paid, 0),
  };
}

export async function createPaymentAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const session = await requireRole("tenant");
    const [tenant] = await db.select({ id: tenants.id }).from(tenants).where(eq(tenants.userId, session.user.id)).limit(1);

    if (!tenant) {
      throw new Error("Tenant profile not found.");
    }

    const amount = parseNumber(String(formData.get("amount")));
    const periodMonth = parseInteger(String(formData.get("periodMonth")), "Period month");
    const periodYear = parseInteger(String(formData.get("periodYear")), "Period year");
    const fortnight = parseInteger(String(formData.get("fortnight")), "Fortnight");
    const paymentDateRaw = String(formData.get("paymentDate"));
    const paymentDate = new Date(paymentDateRaw);
    const note = String(formData.get("note") ?? "");

    if (Number.isNaN(paymentDate.getTime())) {
      throw new Error("Payment date is invalid.");
    }

    const receiptFile = formData.get("receipt") as File | null;

    if (!receiptFile || receiptFile.size === 0) {
      throw new Error("Receipt upload is required.");
    }

    const uploaded = await saveUploadedFile(receiptFile, "rent");

    const [insertedPayment] = await db
      .insert(payments)
      .values({
        tenantId: tenant.id,
        amount: amount.toFixed(2),
        paymentDate,
        periodMonth,
        periodYear,
        fortnight,
        note,
        receiptPath: uploaded.filePath,
        receiptThumbnailPath: uploaded.thumbnailPath,
      })
      .returning({ id: payments.id });

    if (!insertedPayment) {
      throw new Error("Unable to create payment.");
    }

    await db.insert(receipts).values({
      category: "rent",
      filePath: uploaded.filePath,
      thumbnailPath: uploaded.thumbnailPath,
      mimeType: uploaded.mimeType,
      periodMonth: String(periodMonth),
      periodYear: String(periodYear),
      paymentId: insertedPayment.id,
      createdByUserId: session.user.id,
    });

    revalidatePath("/dashboard/tenant");
    revalidatePath("/dashboard/admin");

    return {
      success: true,
      message: "Payment submitted successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to submit payment.",
    };
  }
}

export async function updatePaymentAction(
  paymentId: string,
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireRole("admin");
    const amount = parseNumber(String(formData.get("amount")));
    const note = String(formData.get("note") ?? "");
    const periodMonth = parseInteger(String(formData.get("periodMonth")), "Period month");
    const periodYear = parseInteger(String(formData.get("periodYear")), "Period year");
    const fortnight = parseInteger(String(formData.get("fortnight")), "Fortnight");
    const paymentDateRaw = String(formData.get("paymentDate"));
    const paymentDate = new Date(paymentDateRaw);

    if (Number.isNaN(paymentDate.getTime())) {
      throw new Error("Payment date is invalid.");
    }

    await db
      .update(payments)
      .set({
        amount: amount.toFixed(2),
        note,
        periodMonth,
        periodYear,
        fortnight,
        paymentDate,
        updatedAt: new Date(),
      })
      .where(eq(payments.id, paymentId));

    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/admin/tenants");
    return { success: true, message: "Payment updated." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Failed to update payment." };
  }
}

export async function deletePaymentAction(paymentId: string): Promise<ActionState> {
  try {
    await requireRole("admin");

    await db.delete(payments).where(eq(payments.id, paymentId));
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/admin/tenants");
    return { success: true, message: "Payment deleted." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Failed to delete payment." };
  }
}

export async function listMissingPaymentsForPeriod(month: number, year: number) {
  await requireAnyRole(["admin"]);

  const allTenants = await db
    .select({
      tenantId: tenants.id,
      displayName: tenants.displayName,
      rentShare: tenants.rentShare,
      active: tenants.active,
    })
    .from(tenants)
    .where(eq(tenants.active, true));

  if (!allTenants.length) {
    return [];
  }

  const paymentRows = await db
    .select({
      tenantId: payments.tenantId,
      total: sql<string>`COALESCE(SUM(${payments.amount}), 0)`,
    })
    .from(payments)
    .where(and(eq(payments.periodMonth, month), eq(payments.periodYear, year)))
    .groupBy(payments.tenantId);

  const paymentMap = new Map(paymentRows.map((row) => [row.tenantId, Number(row.total)]));

  return allTenants.map((tenant) => {
    const expected = Number(tenant.rentShare);
    const paid = paymentMap.get(tenant.tenantId) ?? 0;
    return {
      tenantId: tenant.tenantId,
      tenantName: tenant.displayName,
      expected,
      paid,
      pending: Math.max(expected - paid, 0),
      flagged: paid < expected,
    };
  });
}

export async function canTenantAccessPayment(paymentId: string): Promise<boolean> {
  const session = await requireSession();

  if (session.user.role === "admin") {
    return true;
  }

  const [tenant] = await db.select({ id: tenants.id }).from(tenants).where(eq(tenants.userId, session.user.id)).limit(1);

  if (!tenant) {
    return false;
  }

  const [payment] = await db
    .select({ tenantId: payments.tenantId })
    .from(payments)
    .where(and(eq(payments.id, paymentId), eq(payments.tenantId, tenant.id)))
    .limit(1);

  return Boolean(payment);
}
