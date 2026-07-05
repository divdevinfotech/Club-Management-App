"use client";

import { useState } from "react";
import { completeOnboarding } from "@/lib/auth/actions";
import { AuthCard } from "@/components/auth/auth-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AlertError } from "@/components/ui/alert";

/**
 * Shown after a successful Google OAuth sign-up when the auth user has no
 * tenant yet. Captures the business name and provisions the tenant + admin
 * user row (Rules 26, 30) via the `completeOnboarding` server action, which
 * then redirects to /dashboard.
 */
export default function OnboardingPage() {
  const [businessName, setBusinessName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (businessName.trim().length < 2) {
      setError("Business name must be at least 2 characters.");
      return;
    }
    setBusy(true);
    const res = await completeOnboarding({ businessName: businessName.trim() });
    if (!res.ok) {
      setError(res.error);
      setBusy(false);
    }
    // completeOnboarding redirects on success.
  }

  return (
    <AuthCard
      title="Name your workspace"
      subtitle="One last step to finish setting up your trial."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="businessName">Business name</Label>
          <Input
            id="businessName"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Healthy Life Wellness Club"
            autoFocus
            autoComplete="organization"
          />
        </div>
        <AlertError message={error ?? ""} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? "Setting up…" : "Finish & enter dashboard"}
        </Button>
      </form>
    </AuthCard>
  );
}
