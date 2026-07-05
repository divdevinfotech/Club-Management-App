"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { GoogleButton } from "./google-button";
import { EmailForm } from "./email-form";
import { PhoneForm } from "./phone-form";

/**
 * Combined auth-method selector (Google / Email / Phone) reused across the
 * admin login, admin signup, and staff invitation-acceptance screens.
 *
 *  - mode "signup": email & phone provision a new tenant (Rule 30) using the
 *    `businessName` captured above; Google redirects to /onboarding to ask
 *    for the business name after the OAuth callback.
 *  - mode "signin": pure authentication; routing to /dashboard happens after.
 *  - `onVerified`: when provided, runs after phone OTP success (used by the
 *    staff invite flow to bind the invitee to the inviting tenant).
 */
export function AuthMethods({
  mode,
  businessName,
  onAuthenticated,
  signupRedirect = "/onboarding",
}: {
  mode: "signin" | "signup";
  businessName?: string;
  /** Post-auth hook (email + phone); caller handles invitation binding etc. */
  onAuthenticated?: () => Promise<{ ok: boolean; error?: string } | void>;
  signupRedirect?: string;
}) {
  const [tab, setTab] = useState<"google" | "email" | "phone">("google");

  return (
    <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
      <TabsList>
        <TabsTrigger value="google">Google</TabsTrigger>
        <TabsTrigger value="email">Email</TabsTrigger>
        <TabsTrigger value="phone">Phone</TabsTrigger>
      </TabsList>

      <TabsContent value="google">
        <div className="space-y-3">
          <GoogleButton
            redirectTo={mode === "signup" ? signupRedirect : "/dashboard"}
            label={mode === "signup" ? "Start trial with Google" : "Continue with Google"}
          />
          <p className="text-xs text-muted-foreground text-center">
            {mode === "signup"
              ? "We'll ask for your business name after Google verifies you."
              : "You'll be redirected to your dashboard."}
          </p>
        </div>
      </TabsContent>

      <TabsContent value="email">
        <EmailForm
          mode={mode}
          businessName={businessName}
          onAuthenticated={onAuthenticated}
        />
      </TabsContent>

      <TabsContent value="phone">
        <PhoneForm
          mode={mode}
          businessName={businessName}
          onVerified={onAuthenticated}
        />
      </TabsContent>
    </Tabs>
  );
}
