import {
  pgTable,
  uuid,
  text,
  numeric,
  boolean,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { tenants } from "./tenancy";
import { products } from "./products";

/**
 * Rule 19: Admin-defined inventory locations (Club 1, Home, Godown …).
 * Exactly one is marked `isPrimary`.
 */
export const inventoryLocations = pgTable(
  "inventory_locations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    isPrimary: boolean("is_primary").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("inv_locations_tenant_name_idx").on(t.tenantId, t.name)],
);

/**
 * Rule 19: stock quantities per product per location. Selling deducts from
 * a chosen location via `saleItems.locationId`.
 * Rule 20: a row with `quantity = 0` renders the "Out of Stock" badge.
 */
export const productStock = pgTable(
  "product_stock",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    locationId: uuid("location_id")
      .notNull()
      .references(() => inventoryLocations.id, { onDelete: "cascade" }),
    quantity: numeric("quantity", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
  },
  (t) => [
    uniqueIndex("product_stock_unique").on(
      t.tenantId,
      t.productId,
      t.locationId,
    ),
    index("product_stock_location_idx").on(t.locationId),
  ],
);
