import { index, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const receiptCategoryEnum = pgEnum("receipt_category", ["rent", "electricity", "gas", "internet"]);

export const receipts = pgTable(
  "receipts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    category: receiptCategoryEnum("category").notNull(),
    filePath: text("file_path").notNull(),
    thumbnailPath: text("thumbnail_path"),
    mimeType: text("mime_type").notNull(),
    periodMonth: text("period_month").notNull(),
    periodYear: text("period_year").notNull(),
    paymentId: uuid("payment_id"),
    billId: uuid("bill_id"),
    createdByUserId: uuid("created_by_user_id").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    index("receipts_category_idx").on(table.category),
    index("receipts_month_year_idx").on(table.periodYear, table.periodMonth),
    index("receipts_payment_idx").on(table.paymentId),
    index("receipts_bill_idx").on(table.billId),
  ],
);
