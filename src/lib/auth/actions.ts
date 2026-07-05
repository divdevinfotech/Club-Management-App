"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getCurrentUser } from "./session";
import { ALL_PERMISSIONS } from "./permissions";
import {
  onboardingSchema,
  staffInviteSchema,
  type OnboardingInput,
  type StaffInviteInput,
} from "./validations";
import { staffInvitations, users } from "@/lib/db/schema";
import { eq, and, gt } from "drizzle-orm";
import { db } from "@/lib/db";

// --------------------------------------------------------------------------
// Result helpers
// --------------------------------------------------------------------------
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const ok = <T>(data: T): ActionResult<T> => ({ ok: true, data });
const err = (error: string): ActionResult<never> => ({ ok: false, error });

// --------------------------------------------------------------------------
// Rule 30: provision a new Admin tenant with a 14-day free trial.
// Called after Supabase Auth confirms the signup (email/phone/Google).
// --------------------------------------------------------------------------
export async function provisionTenant(input: {
  businessName: string;
  name?: string;
}): Promise<ActionResult<{ tenantId: string; userId: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return err("Your session expired. Please sign in again.");

  const parsed = onboardingSchema.safeParse({ businessName: input.businessName });
  if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid name");

  const service = createServiceClient();

  // Idempotency: if a user row already exists for this auth_id, return it.
  const { data: existing } = await service
    .from("users")
    .select("id, tenant_id")
    .eq("auth_id", user.id)
    .maybeSingle();
  if (existing) {
    return ok({ tenantId: existing.tenant_id as string, userId: existing.id as string });
  }

  const trialStart = new Date();
  const trialEnd = new Date(trialStart.getTime() + 14 * 24 * 60 * 60 * 1000);

  // 1. Create the tenant (the "Closed Room" — Rule 7).
  const { data: tenant, error: tenantErr } = await service
    .from("tenants")
    .insert({
      business_name: input.businessName,
      owner_email: user.email ?? user.phone ?? "",
      trial_started_at: trialStart.toISOString(),
      trial_ends_at: trialEnd.toISOString(),
      subscription_status: "trial",
    })
    .select("id")
    .single();
  if (tenantErr || !tenant) return err("Could not create your workspace. Try again.");

  // 2. Bind the auth user to the tenant as Admin with full permissions.
  const { data: dbUser, error: userErr } = await service
    .from("users")
    .insert({
      tenant_id: tenant.id,
      auth_id: user.id,
      email: user.email ?? null,
      phone: user.phone ?? null,
      name: input.name ?? user.email?.split("@")[0] ?? "Admin",
      role: "admin",
      status: "active",
      permissions: ALL_PERMISSIONS,
    })
    .select("id")
    .single();
  if (userErr || !dbUser) return err("Could not create your admin profile. Try again.");

  return ok({ tenantId: tenant.id, userId: dbUser.id });
}

// --------------------------------------------------------------------------
// /onboarding: completes Google-OAuth signups that need a business name.
// --------------------------------------------------------------------------
export async function completeOnboarding(
  input: OnboardingInput,
): Promise<ActionResult> {
  const res = await provisionTenant({ businessName: input.businessName });
  if (!res.ok) return err(res.error);
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

// --------------------------------------------------------------------------
// Rule 28: Admin creates a staff invitation. Nobody can sign up as Staff
// without one.
// --------------------------------------------------------------------------
export async function createStaffInvitation(
  input: StaffInviteInput,
): Promise<ActionResult<{ inviteUrl: string }>> {
  const parsed = staffInviteSchema.safeParse(input);
  if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid input");

  const current = await getCurrentUser();
  if (!current) return err("Sign in first.");
  if (current.role !== "admin") return err("Only admins can invite staff.");

  const isEmail = input.contact.includes("@");
  const token = crypto.randomUUID();

  const service = createServiceClient();
  const { error } = await service.from("staff_invitations").insert({
    tenant_id: current.tenantId,
    email: isEmail ? input.contact : null,
    phone: isEmail ? null : input.contact,
    token,
    invited_by: current.userId,
    status: "pending",
    // expires_at default of now()+7d comes from the schema; set explicitly
    // because the service client doesn't apply Drizzle defaults.
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });
  if (error) return err("Could not create the invitation.");

  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/invite/${token}`;
  return ok({ inviteUrl });
}

// --------------------------------------------------------------------------
// Rule 28: a staff member accepts an invitation. Called after the invitee
// has authenticated via Supabase (email/phone/Google). Binds their auth_id
// to the inviter's tenant as a Staff user.
// --------------------------------------------------------------------------
export async function acceptStaffInvitation(
  token: string,
): Promise<ActionResult<{ tenantId: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return err("Sign in to accept the invitation.");

  const service = createServiceClient();

  // Look up the invitation, ensuring it is pending and not expired.
  const [invitation] = await db
    .select()
    .from(staffInvitations)
    .where(
      and(
        eq(staffInvitations.token, token),
        eq(staffInvitations.status, "pending"),
        gt(staffInvitations.expiresAt, new Date()),
      ),
    )
    .limit(1);
  if (!invitation) return err("This invitation is invalid or has expired.");

  // Verify the contact matches the authenticated user (email or phone).
  const contactMatch =
    (invitation.email && user.email === invitation.email) ||
    (invitation.phone && user.phone === invitation.phone);
  if (!contactMatch) {
    return err(
      `Sign in with the ${invitation.email ? "email" : "phone"} the invitation was sent to.`,
    );
  }

  // Idempotency: already accepted?
  const { data: existing } = await service
    .from("users")
    .select("id, tenant_id")
    .eq("auth_id", user.id)
    .maybeSingle();
  if (existing) {
    await service
      .from("staff_invitations")
      .update({ status: "accepted" })
      .eq("id", invitation.id);
    return ok({ tenantId: existing.tenant_id as string });
  }

  // Fetch the inviter's display name for the new staff row.
  const [inviter] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, invitation.invitedBy))
    .limit(1);

  const { data: newStaff, error: userErr } = await service
    .from("users")
    .insert({
      tenant_id: invitation.tenantId,
      auth_id: user.id,
      email: user.email ?? invitation.email,
      phone: user.phone ?? invitation.phone,
      name: inviter?.name ? `${inviter.name}'s Staff` : "Staff",
      role: "staff",
      status: "active",
      // Staff start with NO permissions — the Admin manually approves grants (Rule 1).
      permissions: {},
    })
    .select("id, tenant_id")
    .single();
  if (userErr || !newStaff) return err("Could not create your staff profile.");

  await service
    .from("staff_invitations")
    .update({ status: "accepted" })
    .eq("id", invitation.id);

  return ok({ tenantId: newStaff.tenant_id as string });
}

// --------------------------------------------------------------------------
// Sign out — clears the Supabase session and sends the user to /login.
// --------------------------------------------------------------------------
export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
