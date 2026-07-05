import {
  pgTable,
  uuid,
  text,
  numeric,
  boolean,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { tenants } from "./tenancy";

/**
 * Rule 3: every product has 6 manually-entered price levels. The system
 * does NOT auto-calculate by subtracting percentages from MRP. At sale
 * time we read the column matching the client's `pricingLevel`.
 * Rule 8 / Rule 23: `volumePoints` feeds invoice lines and the VP report.
 */
export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    sku: text("sku"),
    priceMrp: numeric("price_mrp", { precision: 12, scale: 2 }).notNull(),
    priceP15: numeric("price_p15", { precision: 12, scale: 2 }).notNull(),
    priceP25: numeric("price_p25", { precision: 12, scale: 2 }).notNull(),
    priceP35: numeric("price_p35", { precision: 12, scale: 2 }).notNull(),
    priceP42: numeric("price_p42", { precision: 12, scale: 2 }).notNull(),
    priceP50: numeric("price_p50", { precision: 12, scale: 2 }).notNull(),
    volumePoints: numeric("volume_points", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("products_tenant_sku_idx").on(t.tenantId, t.sku)],
);
