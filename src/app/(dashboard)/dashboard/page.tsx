import Link from "next/link";
import {
  Coffee,
  Users,
  Network,
  Receipt,
  Wallet,
  BookText,
  Package,
  Warehouse,
  BarChart3,
} from "lucide-react";

/**
 * Rule 32 — Minimalist Dashboard.
 * No stats, no charts. Just a welcome message and straightforward
 * navigation shortcuts to the core sections.
 */
const SHORTCUTS = [
  { label: "Attendance", href: "/dashboard/attendance", icon: Coffee, desc: "Log shakes per club" },
  { label: "Clients", href: "/dashboard/clients", icon: Users, desc: "Profiles & weight tracking" },
  { label: "Coach Tree", href: "/dashboard/coaches/tree", icon: Network, desc: "Downline network" },
  { label: "Invoices", href: "/dashboard/sales", icon: Receipt, desc: "Sales & billing" },
  { label: "Payments", href: "/dashboard/payments", icon: Wallet, desc: "Record & settle" },
  { label: "Khata", href: "/dashboard/khata", icon: BookText, desc: "Pending balances" },
  { label: "Products", href: "/dashboard/products", icon: Package, desc: "6-level pricing" },
  { label: "Inventory", href: "/dashboard/inventory", icon: Warehouse, desc: "Multi-location stock" },
  { label: "Reports", href: "/dashboard/reports/financial", icon: BarChart3, desc: "VP & financial" },
];

export default function DashboardHome() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground mt-1">
          Pick a section below to get started.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SHORTCUTS.map(({ label, href, icon: Icon, desc }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-sm"
          >
            <div className="flex items-start gap-4">
              <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                  {label}
                </p>
                <p className="text-sm text-muted-foreground mt-0.5">{desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
