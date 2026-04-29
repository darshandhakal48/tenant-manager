import { relations } from "drizzle-orm";
import { boolean, index, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "@/model/schema/auth";

export const tenants = pgTable(
  "tenants",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    rentShare: numeric("rent_share", { precision: 12, scale: 2 }).notNull(),
    moveInDate: timestamp("move_in_date", { mode: "date" }).notNull(),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [index("tenants_user_id_idx").on(table.userId), index("tenants_active_idx").on(table.active)],
);

export const tenantsRelations = relations(tenants, ({ one }) => ({
  user: one(users, { fields: [tenants.userId], references: [users.id] }),
}));
