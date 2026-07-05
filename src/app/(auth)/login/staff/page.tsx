import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

/**
 * Rule 27 + Rule 28: Staff cannot self-register. They must have received an
 * invitation link (`/invite/[token]`) from their Admin. This page explains
 * that and points them to the invite link, or lets a previously-bound staff
 * member sign straight in.
 */
export default function StaffLoginPage() {
  return (
    <AuthCard
      title="Sign in as Staff"
      subtitle="You need an invitation link from your Admin."
    >
      <div className="space-y-5">
        <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-2">
          <div className="flex items-start gap-2.5">
            <Mail className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div className="space-y-1 text-sm">
              <p className="font-medium text-foreground">No invitation yet?</p>
              <p className="text-muted-foreground">
                Ask your Admin to send you an invite. You&apos;ll receive a link
                by email or phone — open it to sign in and join their workspace.
              </p>
            </div>
          </div>
        </div>

        <Button asChild size="lg" className="w-full">
          <Link href="/login/admin">I have a link — go back</Link>
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              Already accepted?
            </span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground text-center">
          If you&apos;ve already joined a workspace, open the invitation link
          again and sign in — you&apos;ll be taken straight to your dashboard.
        </p>
      </div>
    </AuthCard>
  );
}
