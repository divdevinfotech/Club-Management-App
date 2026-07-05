import {
  pgTable,
  uuid,
  text,
  date,
  numeric,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { tenants } from "./tenancy";
import { clients } from "./clients";
import { products } from "./products";
import { clubs } from "./clubs";
import { inventoryLocations } from "./inventory";

/**
 * A "Sale" (Rule 4) is also an "Invoice" (Rule 8). One row per transaction
 * with a tenant-scoped `invoiceNumber`. The line items live in `saleItems`.
 *
 * Rule 21: `invoiceType` distinguishes the three invoice shapes —
 *   retail  = products only (includes VP)
 *   club    = shakes only
 *   unified = shakes + products (VP only on product lines)
 */
export const sales = pgTable(
  "sales",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    invoiceNumber: text("invoice_number").notNull(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id),
    // Rule 8: only the primary coach appears on the invoice
    primaryCoachId: uuid("primary_coach_id").references(() => clients.id),
    saleDate: date("sale_date").notNull(),
    invoiceType: text("invoice_type", {
      enum: ["retail", "club", "unified"],
    }).notNull(),
    subtotal: numeric("subtotal", { precision: 14, scale: 2 }).notNull(),
    totalAmount: numeric("total_amount", { precision: 14, scale: 2 }).notNull(),
    paidAmount: numeric("paid_amount", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    // Rule 9: remaining balance → khata
    pendingAmount: numeric("pending_amount", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    // Rule 23: total volume points for this invoice
    totalVp: numeric("total_vp", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    status: text("status", {
      enum: ["paid", "partial", "pending"],
    }).notNull(),
    // Rule 16: postpaid interval shown on the invoice
    billingStart: date("billing_start"),
    billingEnd: date("billing_end"),
    // Rule 15: prepaid package this sale purchased (if any)
    prepaidMembershipId: uuid("prepaid_membership_id"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("sales_tenant_invoice_idx").on(t.tenantId, t.invoiceNumber),
    index("idx_sales_client_status").on(t.tenantId, t.clientId, t.status),
  ],
);

/**
 * Line items for a sale. `itemType` is `product` or `shake`; for shakes the
 * `volumePoints` is always 0 (Rule 21). `rate` is the level-applied price
 * for products (Rule 3) or the (possibly overridden) shake rate.
 */
export const saleItems = pgTable("sale_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  saleId: uuid("sale_id")
    .notNull()
    .references(() => sales.id, { onDelete: "cascade" }),
  itemType: text("item_type", { enum: ["product", "shake"] }).notNull(),
  productId: uuid("product_id").references(() => products.id),
  clubId: uuid("club_id").references(() => clubs.id),
  // Snapshot of the name at sale time, so historical invoices never break
  name: text("name").notNull(),
  quantity: numeric("quantity", { precision: 14, scale: 2 }).notNull(),
  rate: numeric("rate", { precision: 12, scale: 2 }).notNull(),
  total: numeric("total", { precision: 14, scale: 2 }).notNull(),
  // Rule 21: 0 for shake lines
  volumePoints: numeric("volume_points", { precision: 12, scale: 2 })
    .notNull()
    .default("0"),
  // Rule 19: where the stock was deducted from
  locationId: uuid("location_id").references(() => inventoryLocations.id),
});
