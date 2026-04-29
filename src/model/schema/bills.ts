import { relations } from "drizzle-orm";
import { boolean, index, numeric, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const billCategoryEnum = pgEnum("bill_category", ["electricity", "gas", "internet"]);

export const bills = pgTable(
  "bills",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    category: billCategoryEnum("category").notNull(),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    dueDate: timestamp("due_date", { mode: "date" }).notNull(),
    paidDate: timestamp("paid_date", { mode: "date" }),
    paid: boolean("paid").notNull().default(false),
    note: text("note"),
    receiptPath: text("receipt_path"),
    receiptThumbnailPath: text("receipt_thumbnail_path"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    index("bills_category_idx").on(table.category),
    index("bills_due_date_idx").on(table.dueDate),
    index("bills_paid_idx").on(table.paid),
  ],
);

export const billsRelations = relations(bills, () => ({}));
