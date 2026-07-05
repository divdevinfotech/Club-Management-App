import {
  pgTable,
  uuid,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * The SaaS customer = one Admin's business = one "Closed Room" (Rule 7).
 * All other tenant-scoped tables carry `tenantId` and are protected by RLS.
 */
export const tenants = pgTable(
  "tenants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    businessName: text("business_name").notNull(),
    ownerEmail: text("owner_email").notNull(),
    countryCode: text("country_code").default("+91"),
    // Rule 30: 14-day free trial
    trialStartedAt: timestamp("trial_started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    trialEndsAt: timestamp("trial_ends_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    // Rule 31: trial_expired locks the tenant to read-only
    subscriptionStatus: text("subscription_status", {
      enum: ["trial", "active", "trial_expired", "cancelled", "suspended"],
    })
      .notNull()
      .default("trial"),
    stripeCustomerId: text("stripe_customer_id"),
    stripeSubscriptionId: text("stripe_subscription_id"),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("tenants_owner_email_idx").on(t.ownerEmail)],
);
