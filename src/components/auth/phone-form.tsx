"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { provisionTenant } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertError } from "@/components/ui/alert";

type Phase = "phone" | "code";

/**
 * Phone OTP form (Rule 26). Two phases:
 *   1. Enter phone → `signInWithOtp({ phone })` sends a 6-digit code.
 *   2. Enter code → `verifyOtp({ phone, token })` establishes a session.
 *
 * After verification:
 *   - signup mode without `onVerified`: provisions the tenant + admin row,
 *     then routes to /dashboard.
 *   - signin mode without `onVerified`: routes to /dashboard.
 *   - with `onVerified`: the caller handles post-auth (e.g. accepting a
 *     staff invitation) and routing.
 */
export function PhoneForm({
  mode,
  businessName,
  onVerified,
}: {
  mode: "signin" | "signup";
  businessName?: string;
  onVerified?: () => Promise<{ ok: boolean; error?: string } | void>;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [phase, setPhase] = useState<Phase>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: otpError } = await supabase.auth.signInWithOtp({ phone });
    if (otpError) {
      setError(otpError.message);
      setBusy(false);
      return;
    }
    setPhase("code");
    setBusy(false);
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      phone,
      token: code,
      options: { method: "sms" },
    });
    if (verifyError) {
      setError(verifyError.message);
      setBusy(false);
      return;
    }

    if (onVerified) {
      const res = await onVerified();
      if (res && !res.ok) {
        setError(res.error ?? "Could not complete sign-in.");
        setBusy(false);
        return;
      }
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    if (mode === "signup") {
      if (!businessName || businessName.trim().length < 2) {
        setError("Enter your business name above first.");
        setBusy(false);
        return;
      }
      const res = await provisionTenant({ businessName: businessName.trim() });
      if (!res.ok) {
        setError(res.error);
        setBusy(false);
        return;
      }
    }
    router.replace("/dashboard");
    router.refresh();
  }

  if (phase === "phone") {
    return (
      <form onSubmit={sendOtp} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone number</Label>
          <Input
            id="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
          />
          <p className="text-xs text-muted-foreground">
            Include the country code. We&apos;ll text a 6-digit code.
          </p>
        </div>
        <AlertError message={error ?? ""} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? "Sending…" : "Send code"}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={verifyCode} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="code">Verification code</Label>
        <Input
          id="code"
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          placeholder="123456"
          className="text-center text-lg tracking-widest"
        />
        <p className="text-xs text-muted-foreground">
          Sent to {phone}.{" "}
          <button
            type="button"
            className="text-primary hover:underline"
            onClick={() => setPhase("phone")}
          >
            Change number
          </button>
        </p>
      </div>
      <AlertError message={error ?? ""} />
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy ? "Verifying…" : "Verify & continue"}
      </Button>
    </form>
  );
}
