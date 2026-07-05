import {
  pgTable,
  uuid,
  date,
  text,
  numeric,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { tenants } from "./tenancy";
import { clients } from "./clients";

/**
 * Rule 13: per-visit health metrics. All eight tracked metrics live on one
 * row so the progress screen (Rule 14) can render any of them over a date
 * range. A UNIQUE constraint on (tenant, client, date) prevents duplicate
 * entries for the same visit.
 */
export const weightAnalysis = pgTable(
  "weight_analysis",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    visitDate: date("visit_date").notNull(),
    weightKg: numeric("weight_kg", { precision: 6, scale: 2 }),
    fatPct: numeric("fat_pct", { precision: 5, scale: 2 }),
    visceralFat: numeric("visceral_fat", { precision: 4, scale: 1 }),
    bmr: numeric("bmr", { precision: 6, scale: 1 }),
    bmi: numeric("bmi", { precision: 4, scale: 1 }),
    metabolicAge: numeric("metabolic_age", { precision: 4, scale: 1 }),
    tsf: numeric("tsf", { precision: 5, scale: 2 }), // triceps skinfold (mm)
    muscleMass: numeric("muscle_mass", { precision: 6, scale: 2 }), // kg
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("weight_analysis_unique").on(t.tenantId, t.clientId, t.visitDate),
    index("idx_weight_client_date").on(t.tenantId, t.clientId, t.visitDate),
  ],
);
