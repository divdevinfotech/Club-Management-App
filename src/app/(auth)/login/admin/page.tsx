import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthMethods } from "@/components/auth/auth-methods";

/**
 * Rule 27: Admin sign-in. Google / email / phone (Rule 26). After auth the
 * user lands on /dashboard; if no tenant is bound yet (new Google signup),
 * the session resolver routes them to /onboarding.
 */
export default function AdminLoginPage() {
  return (
    <AuthCard
      title="Sign in as Admin"
      subtitle="Access your wellness club workspace."
    >
      <div className="space-y-5">
        <AuthMethods mode="signin" />

        <p className="text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link
            href="/signup"
            className="text-primary font-medium hover:underline"
          >
            Start a 14-day free trial
          </Link>
        </p>
        <p className="text-center text-sm text-muted-foreground">
          Are you a team member?{" "}
          <Link
            href="/login/staff"
            className="text-primary font-medium hover:underline"
          >
            Sign in as Staff
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
