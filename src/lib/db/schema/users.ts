import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  integer,
} from "drizzle-orm/pg-core";
import { tenants } from "./tenancy";
import { relations } from "drizzle-orm";

/**
 * App users — both Admin (Rule 1: full access) and Staff (limited access,
 * permissions manually approved by Admin). `authId` links to Supabase Auth.
 */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  authId: uuid("auth_id").unique(), // supabase auth.users.id
  email: text("email"),
  phone: text("phone"),
  name: text("name").notNull(),
  role: text("role", { enum: ["admin", "staff"] }).notNull(),
  status: text("status", { enum: ["active", "invited", "disabled"] })
    .notNull()
    .default("active"),
  // Staff permission grant map (Rule 1). Example:
  // { "sales:create": true, "clients:read": true, "tree:read": false }
  permissions: jsonb("permissions").notNull().default({}),
  invitedBy: uuid("invited_by"),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * Rule 28: nobody can sign up directly as Staff. The Admin sends an
 * invitation; the row exists until the invitee accepts and a `users` row
 * is created.
 */
export const staffInvitations = pgTable("staff_invitations", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  email: text("email"),
  phone: text("phone"),
  token: text("token").notNull().unique(),
  invitedBy: uuid("invited_by")
    .notNull()
    .references(() => users.id),
  status: text("status", {
    enum: ["pending", "accepted", "expired", "revoked"],
  })
    .notNull()
    .default("pending"),
  expiresAt: timestamp("expires_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * Tenant-scoped invoice number sequence (Rule 8).
 * Allocated under `LOCK TABLE` to guarantee uniqueness per tenant.
 */
export const invoiceCounters = pgTable("invoice_counters", {
  tenantId: uuid("tenant_id")
    .primaryKey()
    .references(() => tenants.id, { onDelete: "cascade" }),
  lastNumber: integer("last_number").notNull().default(0),
  prefix: text("prefix").notNull().default("INV"),
});

export const usersRelations = relations(users, ({ one }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id],
  }),
}));
