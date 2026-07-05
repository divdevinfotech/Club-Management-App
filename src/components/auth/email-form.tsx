"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { provisionTenant } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertError } from "@/components/ui/alert";

/**
 * Email + password form used for both admin sign-in and admin sign-up.
 *
 *  - signin: calls `supabase.auth.signInWithPassword`, then routes to /dashboard.
 *  - signup: calls `supabase.auth.signUpWithPassword`, then invokes the
 *    `provisionTenant` server action to create the tenant + admin user row
 *    (Rules 26, 30) before routing to /dashboard.
 *
 * The `businessName` field is required in signup mode — it seeds the new
 * tenant row.
 */
export function EmailForm({
  mode,
  businessName,
  onAuthenticated,
}: {
  mode: "signin" | "signup";
  businessName?: string;
  /** Runs after a successful sign-in; caller handles routing. */
  onAuthenticated?: () => Promise<{ ok: boolean; error?: string } | void>;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);

    try {
      if (mode === "signup") {
        if (!businessName || businessName.trim().length < 2) {
          setError("Enter your business name above first.");
          setBusy(false);
          return;
        }
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) {
          setError(signUpError.message);
          setBusy(false);
          return;
        }
        // Session is established for non-email-confirmation projects. If
        // email confirmation is enabled, the user must click the link in
        // their inbox first; provisioning then happens on first login via
        // /onboarding.
        if (data.session) {
          const res = await provisionTenant({ businessName: businessName.trim() });
          if (!res.ok) {
            setError(res.error);
            setBusy(false);
            return;
          }
          router.replace("/dashboard");
          router.refresh();
        } else {
          setError("Check your inbox to confirm your email, then sign in.");
          setBusy(false);
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError(signInError.message);
          setBusy(false);
          return;
        }
        if (onAuthenticated) {
          const res = await onAuthenticated();
          if (res && !res.ok) {
            setError(res.error ?? "Could not complete sign-in.");
            setBusy(false);
            return;
          }
          router.replace("/dashboard");
          router.refresh();
          return;
        }
        router.replace("/dashboard");
        router.refresh();
      }
    } catch (e) {
      setError("Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@business.com"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          required
          minLength={mode === "signup" ? 8 : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={mode === "signup" ? "At least 8 characters" : "••••••••"}
        />
      </div>
      <AlertError message={error ?? ""} />
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy
          ? "Working…"
          : mode === "signup"
            ? "Create account & start trial"
            : "Sign in"}
      </Button>
    </form>
  );
}
