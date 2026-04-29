import { relations } from "drizzle-orm";
import { index, integer, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { tenants } from "@/model/schema/tenants";

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    paymentDate: timestamp("payment_date", { mode: "date" }).notNull(),
    periodMonth: integer("period_month").notNull(),
    periodYear: integer("period_year").notNull(),
    fortnight: integer("fortnight").notNull(),
    note: text("note"),
    receiptPath: text("receipt_path"),
    receiptThumbnailPath: text("receipt_thumbnail_path"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    index("payments_tenant_id_idx").on(table.tenantId),
    index("payments_period_idx").on(table.periodYear, table.periodMonth, table.fortnight),
    index("payments_payment_date_idx").on(table.paymentDate),
  ],
);

export const paymentsRelations = relations(payments, ({ one }) => ({
  tenant: one(tenants, { fields: [payments.tenantId], references: [tenants.id] }),
}));
