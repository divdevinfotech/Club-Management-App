import {
  pgTable,
  uuid,
  text,
  date,
  boolean,
  numeric,
  timestamp,
  integer,
  index,
} from "drizzle-orm/pg-core";
import { tenants } from "./tenancy";
import { relations } from "drizzle-orm";
import { PRICING_LEVELS } from "@/lib/utils/pricing";

/**
 * Clients and Coaches share one table (Rule 33 builds the network tree
 * from this single source). `isCoach` distinguishes the two roles; the
 * `uplineCoachId` self-reference builds the hierarchy.
 */
export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone"),
    email: text("email"),
    // Rule 2: pricing level assigned at creation
    pricingLevel: text("pricing_level", {
      enum: PRICING_LEVELS,
    }).notNull(),
    // Rule 12: one-time core health profile
    gender: text("gender", { enum: ["male", "female", "other"] }),
    age: integer("age"),
    startingDate: date("starting_date"),
    heightCm: numeric("height_cm", { precision: 5, scale: 2 }),
    // Rule 33: upline coach builds the tree
    isCoach: boolean("is_coach").notNull().default(false),
    uplineCoachId: uuid("upline_coach_id"),
    // Rule 9: cached pending total — kept in sync via the same DB
    // transaction as payment/sale writes so reports never drift.
    totalPending: numeric("total_pending", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    // Rule 8: only the primary coach appears on invoices
    primaryCoachId: uuid("primary_coach_id"),
    status: text("status", {
      enum: ["active", "inactive", "archived"],
    })
      .notNull()
      .default("active"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("idx_clients_upline").on(t.tenantId, t.uplineCoachId),
    index("idx_clients_tenant").on(t.tenantId),
  ],
);

export const clientsRelations = relations(clients, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [clients.tenantId],
    references: [tenants.id],
  }),
  uplineCoach: one(clients, {
    fields: [clients.uplineCoachId],
    references: [clients.id],
    relationName: "downline",
  }),
  primaryCoach: one(clients, {
    fields: [clients.primaryCoachId],
    references: [clients.id],
    relationName: "primaryCoachOf",
  }),
  downline: many(clients, { relationName: "downline" }),
}));
