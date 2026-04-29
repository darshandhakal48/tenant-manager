import { relations } from "drizzle-orm";
import * as authSchema from "@/model/schema/auth";
import { bills } from "@/model/schema/bills";
import { payments } from "@/model/schema/payments";
import { receipts } from "@/model/schema/receipts";
import { tenants } from "@/model/schema/tenants";

export * from "@/model/schema/auth";
export * from "@/model/schema/bills";
export * from "@/model/schema/payments";
export * from "@/model/schema/receipts";
export * from "@/model/schema/tenants";

export const tenantsPaymentRelations = relations(tenants, ({ many }) => ({
  payments: many(payments),
}));

export const paymentsReceiptRelations = relations(payments, ({ many }) => ({
  receipts: many(receipts),
}));

export const billsReceiptRelations = relations(bills, ({ many }) => ({
  receipts: many(receipts),
}));

export const schema = {
  ...authSchema,
  tenants,
  payments,
  bills,
  receipts,
};
