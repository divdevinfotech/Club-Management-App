import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { AlertCircle } from "lucide-react";

export function Alert({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive",
        className,
      )}
      {...props}
    />
  );
}

export function AlertError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <Alert>
      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
      <span>{message}</span>
    </Alert>
  );
}
