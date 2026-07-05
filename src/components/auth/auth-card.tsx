import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

/**
 * Shared shell for every auth screen (login, signup, onboarding, invite).
 * Centers a single card on a calm background with an optional brand header.
 */
export function AuthCard({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-muted/30">
      <div className={cn("w-full max-w-md", className)}>
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-semibold">
              W
            </div>
            <span className="font-semibold tracking-tight">Wellness Club</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle ? (
            <p className="text-sm text-muted-foreground mt-1.5">{subtitle}</p>
          ) : null}
        </div>
        <Card>
          <CardContent className="p-6">{children}</CardContent>
        </Card>
      </div>
    </div>
  );
}
