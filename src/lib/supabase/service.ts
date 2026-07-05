import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * SERVICE-ROLE client. Bypasses RLS. SERVER-ONLY — never import this from a
 * Client Component or expose the key to the browser. Used for:
 *  - provisioning a tenant + admin user row on first signup (Rules 26/30)
 *  - looking up a session's tenant profile (chicken-and-egg with RLS)
 *  - creating staff invitations (Rule 28)
 *  - binding an invited staff member to their tenant on acceptance
 *
 * For all tenant-scoped reads/writes the app uses the regular pooled DB
 * client (`@/lib/db`) under `withTenant()` so RLS enforces isolation.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set. Add it to .env.local (server only).",
    );
  }
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
