"use server";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { requireAnyRole, requireRole, requireSession } from "@/lib/auth";
import { payments, tenants, users } from "@/model";
import { getCurrentPeriod } from "@/lib/utils";

export async function getCurrentTenantProfile() {
  const session = await requireRole("tenant");

  const [tenant] = await db
    .select({
      id: tenants.id,
      displayName: tenants.displayName,
      rentShare: tenants.rentShare,
      active: tenants.active,
      userId: tenants.userId,
    })
    .from(tenants)
    .where(eq(tenants.userId, session.user.id))
    .limit(1);

  if (!tenant) {
    throw new Error("Tenant profile not found.");
  }

  return {
    ...tenant,
    rentShare: Number(tenant.rentShare),
  };
}

export async function getTenantById(tenantId: string) {
  await requireAnyRole(["admin", "tenant"]);

  const [tenant] = await db
    .select({
      id: tenants.id,
      displayName: tenants.displayName,
      rentShare: tenants.rentShare,
      active: tenants.active,
      userId: tenants.userId,
    })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);

  if (!tenant) {
    throw new Error("Tenant not found.");
  }

  return {
    ...tenant,
    rentShare: Number(tenant.rentShare),
  };
}

export async function listTenants() {
  await requireRole("admin");

  const rows = await db
    .select({
      id: tenants.id,
      displayName: tenants.displayName,
      rentShare: tenants.rentShare,
      active: tenants.active,
      userId: tenants.userId,
      email: users.email,
      role: users.role,
    })
    .from(tenants)
    .innerJoin(users, eq(users.id, tenants.userId))
    .orderBy(desc(tenants.createdAt));

  return rows.map((row) => ({
    ...row,
    rentShare: Number(row.rentShare),
  }));
}

export async function listTenantsWithCurrentDue() {
  await requireRole("admin");

  const { month, year } = getCurrentPeriod();
  const allTenants = await listTenants();

  if (allTenants.length === 0) {
    return [];
  }

  const paymentTotals = await db
    .select({
      tenantId: payments.tenantId,
      amount: sql<string>`COALESCE(SUM(${payments.amount}), 0)`,
    })
    .from(payments)
    .where(and(eq(payments.periodMonth, month), eq(payments.periodYear, year)))
    .groupBy(payments.tenantId);

  const paymentMap = new Map(paymentTotals.map((item) => [item.tenantId, Number(item.amount)]));

  return allTenants.map((tenant) => {
    const paid = paymentMap.get(tenant.id) ?? 0;
    const pending = Math.max(tenant.rentShare - paid, 0);
    return {
      ...tenant,
      paid,
      pending,
      flaggedMissingPayment: pending > 0,
    };
  });
}

export async function listTenantPaymentsByTenantId(tenantId: string) {
  const session = await requireSession();

  if (session.user.role === "tenant") {
    const [selfTenant] = await db.select({ id: tenants.id }).from(tenants).where(eq(tenants.userId, session.user.id));

    if (!selfTenant || selfTenant.id !== tenantId) {
      throw new Error("Forbidden");
    }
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
    .where(eq(payments.tenantId, tenantId))
    .orderBy(desc(payments.paymentDate));

  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}

export async function getTenantMapByIds(tenantIds: string[]) {
  await requireAnyRole(["admin", "tenant"]);

  const uniqueIds = Array.from(new Set(tenantIds));

  if (uniqueIds.length === 0) {
    return new Map<string, { id: string; displayName: string; rentShare: number; userId: string }>();
  }

  const rows = await db
    .select({
      id: tenants.id,
      displayName: tenants.displayName,
      rentShare: tenants.rentShare,
      userId: tenants.userId,
    })
    .from(tenants)
    .where(inArray(tenants.id, uniqueIds));

  return new Map(
    rows.map((item) => [
      item.id,
      { id: item.id, displayName: item.displayName, rentShare: Number(item.rentShare), userId: item.userId },
    ]),
  );
}
