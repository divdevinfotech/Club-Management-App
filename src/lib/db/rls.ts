import { db } from "./index";
import { tenants } from "./schema";
import { eq, sql } from "drizzle-orm";

/**
 * Multi-tenant RLS context helper (Rule 7).
 *
 * Postgres RLS policies on every tenant-scoped table read the session-local
 * setting `app.tenant_id`. We set it inside a transaction so the policy
 * sees it for every statement that runs within.
 *
 * Usage:
 *   await withTenant(tenantId, async (tx) => {
 *     return tx.select().from(clients);
 *   });
 *
 * The matching RLS policy is:
 *   USING (tenant_id = (SELECT current_setting('app.tenant_id', true))::uuid)
 */
export async function withTenant<T>(
  tenantId: string,
  work: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT set_config('app.tenant_id', ${tenantId}, true)`,
    );
    return work(tx);
  });
}

/**
 * Returns true when the tenant is locked into read-only mode (Rule 31).
 * The caller should refuse writes and exports when this is true.
 */
export async function isTenantReadOnly(tenantId: string): Promise<boolean> {
  const [row] = await db
    .select({ status: tenants.subscriptionStatus, ends: tenants.trialEndsAt })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);

  if (!row) return true;
  if (row.status === "active") return false;
  if (row.status === "trial_expired" || row.status === "suspended") return true;
  // trial: read-only only after trialEndsAt has passed
  if (row.status === "trial") {
    return row.ends ? new Date(row.ends).getTime() < Date.now() : false;
  }
  return true;
}
