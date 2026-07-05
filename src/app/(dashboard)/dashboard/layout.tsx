import { Sidebar } from "@/components/layout/sidebar";

/**
 * Authenticated app shell. The sidebar carries navigation to every
 * core section (Rule 32: the dashboard itself stays minimalist — navigation
 * lives here in the shell, not on the dashboard page).
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
      </main>
    </div>
  );
}
