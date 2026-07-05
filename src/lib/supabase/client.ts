import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client. Auth state is persisted in cookies by
 * `@supabase/ssr` so the middleware can refresh the session on each
 * navigation (see `src/middleware.ts`).
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
