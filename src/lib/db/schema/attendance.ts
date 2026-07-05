import {
  pgTable,
  uuid,
  date,
  integer,
  numeric,
  boolean,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { tenants } from "./tenancy";
import { clients } from "./clients";
import { clubs } from "./clubs";

/**
 * Rule 13 / Rule 16: one row per shake consumption. The `rate` is copied
 * from the club default at entry time, but the Admin may override it for
 * trial walk-ins (Rule 17) — `isRateOverride` flags that.
 *
 * Postpaid billing (Rule 16) groups attendance rows inside a date interval
 * and links them to one sale via `linkedSaleId`.
 * Prepaid billing (Rule 15) references the membership that gets decremented.
 */
export const attendance = pgTable(
  "attendance",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    clubId: uuid("club_id")
      .notNull()
      .references(() => clubs.id),
    visitDate: date("visit_date").notNull(),
    shakesConsumed: integer("shakes_consumed").notNull().default(1),
    rate: numeric("rate", { precision: 12, scale: 2 }).notNull(),
    isRateOverride: boolean("is_rate_override").notNull().default(false),
    // Rule 15: prepaid deduction reference
    prepaidMembershipId: uuid("prepaid_membership_id"),
    // Rule 16: postpaid link to the generated invoice
    linkedSaleId: uuid("linked_sale_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("idx_attendance_client_date").on(t.tenantId, t.clientId, t.visitDate)],
);

/**
 * Rule 15: prepaid shake packages. `remainingShakes` is decremented per
 * attendance; the purchase invoice is generated at advance payment time.
 */
export const prepaidMemberships = pgTable("prepaid_memberships", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  clientId: uuid("client_id")
    .notNull()
    .references(() => clients.id, { onDelete: "cascade" }),
  clubId: uuid("club_id")
    .notNull()
    .references(() => clubs.id),
  totalShakes: integer("total_shakes").notNull(),
  remainingShakes: integer("remaining_shakes").notNull(),
  ratePerShake: numeric("rate_per_shake", { precision: 12, scale: 2 }).notNull(),
  purchaseSaleId: uuid("purchase_sale_id"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
