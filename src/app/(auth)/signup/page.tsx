"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthMethods } from "@/components/auth/auth-methods";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Rule 26 + Rule 30: Admin starts a 14-day free trial here. The business
 * name is captured first (it seeds the new tenant row) and then the user
 * picks an auth method. Google skips the inline name — it's collected on
 * /onboarding after the OAuth callback.
 */
export default function SignupPage() {
  const [businessName, setBusinessName] = useState("");

  return (
    <AuthCard
      title="Start your 14-day free trial"
      subtitle="No card required. Full access for 14 days."
    >
      <div className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="businessName">Business name</Label>
          <Input
            id="businessName"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Healthy Life Wellness Club"
            autoComplete="organization"
          />
          <p className="text-xs text-muted-foreground">
            This is your workspace name. You can change it later in Settings.
          </p>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              Choose how to sign in
            </span>
          </div>
        </div>

        <AuthMethods mode="signup" businessName={businessName.trim()} />

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
