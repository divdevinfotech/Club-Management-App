import Link from "next/link";

/**
 * Rule 27: at login the app asks "Sign in as Admin or Staff?".
 * The role chosen here selects the post-auth onboarding path:
 *  - Admin → tenant owner dashboard
 *  - Staff → invitation token lookup → bound to their Admin's tenant
 */
export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Sign in to your wellness club workspace
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/login/admin"
            className="block w-full rounded-lg border border-border bg-card px-4 py-3 text-center font-medium hover:border-primary/40 transition-colors"
          >
            Sign in as Admin
          </Link>
          <Link
            href="/login/staff"
            className="block w-full rounded-lg border border-border bg-card px-4 py-3 text-center font-medium hover:border-primary/40 transition-colors"
          >
            Sign in as Staff
          </Link>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link href="/signup" className="text-primary font-medium hover:underline">
            Start a 14-day free trial
          </Link>
        </p>
      </div>
    </div>
  );
}
