import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { ALL_PERMISSIONS, type Permission, type PermissionMap } from "./permissions";

export type Role = "admin" | "staff";

export interface CurrentUser {
  authId: string;
  email: string | null;
  phone: string | null;
  /** Row from our public.users table (not Supabase auth.users). */
  userId: string;
  tenantId: string;
  name: string;
  role: Role;
  permissions: PermissionMap;
  /** Tenant-level fields the UI needs (trial status etc.). */
  tenant: {
    id: string;
    businessName: string;
    subscriptionStatus: string;
    trialEndsAt: string;
    readOnly: boolean;
  };
}

function computeReadOnly(status: string, trialEndsAt: string): boolean {
  if (status === "active") return false;
  if (status === "trial_expired" || status === "suspended") return true;
  if (status === "trial") {
    return new Date(trialEndsAt).getTime() < Date.now();
  }
  return true;
}

/**
 * Resolves the Supabase auth session to a full app user (auth + tenant +
 * permissions). Returns null when there is no session or the auth user has
 * not yet been bound to a tenant (e.g. mid-Google-OAuth onboarding).
 *
 * The lookup uses the service-role client because our `users` table is
 * RLS-protected by `tenant_id`, which we don't know until we've read the
 * row — a chicken-and-egg that the service role cuts through.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const service = createServiceClient();

  // Lookup our user row by auth_id (bypasses RLS).
  const { data: dbUser, error } = await service
    .from("users")
    .select("id, tenant_id, name, role, permissions, email, phone")
    .eq("auth_id", user.id)
    .maybeSingle();
  if (error || !dbUser) return null;

  const { data: tenant, error: tenantErr } = await service
    .from("tenants")
    .select("id, business_name, subscription_status, trial_ends_at")
    .eq("id", dbUser.tenant_id)
    .maybeSingle();
  if (tenantErr || !tenant) return null;

  const permissions =
    dbUser.role === "admin"
      ? ALL_PERMISSIONS
      : (dbUser.permissions as PermissionMap) ?? {};

  return {
    authId: user.id,
    email: user.email ?? dbUser.email ?? null,
    phone: user.phone ?? dbUser.phone ?? null,
    userId: dbUser.id as string,
    tenantId: dbUser.tenant_id as string,
    name: dbUser.name as string,
    role: dbUser.role as Role,
    permissions,
    tenant: {
      id: tenant.id as string,
      businessName: tenant.business_name as string,
      subscriptionStatus: tenant.subscription_status as string,
      trialEndsAt: tenant.trial_ends_at as string,
      readOnly: computeReadOnly(
        tenant.subscription_status as string,
        tenant.trial_ends_at as string,
      ),
    },
  };
}

/** True when the session user holds the given permission (Rule 1). */
export function can(user: CurrentUser | null, perm: Permission): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  return user.permissions[perm] === true;
}
