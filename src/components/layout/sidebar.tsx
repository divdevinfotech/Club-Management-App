"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import {
  LayoutDashboard,
  Users,
  Network,
  Package,
  Warehouse,
  Coffee,
  Receipt,
  Wallet,
  BookText,
  BarChart3,
  Settings,
  UserCog,
} from "lucide-react";

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
};

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Main",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Attendance", href: "/dashboard/attendance", icon: Coffee, permission: "attendance:read" },
      { label: "Clients", href: "/dashboard/clients", icon: Users, permission: "clients:read" },
      { label: "Coach Tree", href: "/dashboard/coaches/tree", icon: Network, permission: "tree:read" },
    ],
  },
  {
    title: "Sales",
    items: [
      { label: "Invoices", href: "/dashboard/sales", icon: Receipt, permission: "sales:read" },
      { label: "Payments", href: "/dashboard/payments", icon: Wallet, permission: "payments:read" },
      { label: "Khata", href: "/dashboard/khata", icon: BookText, permission: "khata:read" },
    ],
  },
  {
    title: "Catalog & Stock",
    items: [
      { label: "Products", href: "/dashboard/products", icon: Package, permission: "products:read" },
      { label: "Inventory", href: "/dashboard/inventory", icon: Warehouse, permission: "inventory:read" },
      { label: "Clubs", href: "/dashboard/clubs", icon: Coffee, permission: "clubs:read" },
    ],
  },
  {
    title: "Reports",
    items: [
      { label: "VP Report", href: "/dashboard/reports/vp", icon: BarChart3, permission: "reports:read" },
      { label: "Financial", href: "/dashboard/reports/financial", icon: BarChart3, permission: "reports:read" },
    ],
  },
  {
    title: "Admin",
    items: [
      { label: "Staff", href: "/dashboard/staff", icon: UserCog, permission: "staff:manage" },
      { label: "Settings", href: "/dashboard/settings", icon: Settings, permission: "settings:read" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-64 shrink-0 border-r border-border bg-card h-screen sticky top-0">
      <div className="px-5 py-5 border-b border-border">
        <span className="text-sm font-semibold tracking-tight">Wellness Club</span>
      </div>
      <nav className="px-3 py-4 overflow-y-auto h-[calc(100vh-64px)]">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="mb-5">
            <p className="px-2 mb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors",
                        active
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
