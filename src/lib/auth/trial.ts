import { isTenantReadOnly } from "@/lib/db/rls";

/**
 * Rule 30 / Rule 31: trial + strict read-only enforcement.
 *
 * - During the 14-day trial the Admin has full access.
 * - After the trial expires without an active subscription the account is
 *   locked to read-only: existing data is viewable, but no new entries and
 *   no exports/downloads are permitted.
 *
 * This helper is the single source of truth for the app layer. The DB
 * layer additionally enforces writes via RLS / role switching so a bug in
 * the app cannot bypass the lock.
 */
export async function getTenantAccessState(tenantId: string) {
  const readOnly = await isTenantReadOnly(tenantId);
  return { readOnly, canWrite: !readOnly, canExport: !readOnly };
}

export class TenantReadOnlyError extends Error {
  constructor() {
    super(
      "Your free trial has ended. Subscribe to add new entries and export data.",
    );
    this.name = "TenantReadOnlyError";
  }
}
