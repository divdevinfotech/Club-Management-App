import {
  pgTable,
  uuid,
  text,
  date,
  numeric,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { tenants } from "./tenancy";
import { clients } from "./clients";
import { sales } from "./sales";

/**
 * Rule 11: every payment entry requires a Payment Method selection. The
 * enum is intentionally open-ended (`other`) so new methods can be added
 * without a migration.
 */
export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  clientId: uuid("client_id")
    .notNull()
    .references(() => clients.id),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  paymentMethod: text("payment_method", {
    enum: ["cash", "upi", "bank_transfer", "card", "cheque", "other"],
  }).notNull(),
  paymentDate: date("payment_date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * Rule 10: a single payment can settle multiple past pending invoices. The
 * Admin picks the invoices; the system allocates `amountAllocated` to each
 * and the parent payment's `amount` is distributed across these rows.
 */
export const paymentSettlements = pgTable(
  "payment_settlements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    paymentId: uuid("payment_id")
      .notNull()
      .references(() => payments.id, { onDelete: "cascade" }),
    saleId: uuid("sale_id")
      .notNull()
      .references(() => sales.id, { onDelete: "cascade" }),
    amountAllocated: numeric("amount_allocated", {
      precision: 14,
      scale: 2,
    }).notNull(),
  },
  (t) => [uniqueIndex("payment_settlements_unique").on(t.paymentId, t.saleId)],
);
