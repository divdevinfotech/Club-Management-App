/**
 * Rule 1: Staff permissions are a manually-approved grant map. Admins
 * implicitly have all permissions. The keys here are the canonical
 * permission strings used by the UI and server actions.
 */
export const PERMISSIONS = [
  // Clients & coaches
  "clients:read",
  "clients:write",
  "coaches:read",
  "coaches:write",
  "tree:read", // Rule 34: admin-only — never granted to staff
  // Products & inventory
  "products:read",
  "products:write",
  "inventory:read",
  "inventory:write",
  // Clubs & attendance
  "clubs:read",
  "clubs:write",
  "attendance:read",
  "attendance:write",
  // Sales & payments
  "sales:read",
  "sales:write",
  "payments:read",
  "payments:write",
  "khata:read",
  "khata:write",
  // Reports & exports
  "reports:read",
  "reports:export", // Rule 31: blocked when tenant is read-only
  // Settings & staff
  "settings:read",
  "settings:write",
  "staff:manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export type PermissionMap = Partial<Record<Permission, boolean>>;

/** All permissions, used to seed an Admin user. */
export const ALL_PERMISSIONS: PermissionMap = Object.fromEntries(
  PERMISSIONS.map((p) => [p, true]),
) as PermissionMap;

/** Permissions that must NEVER be granted to Staff (Rule 34). */
export const ADMIN_ONLY: ReadonlySet<Permission> = new Set<Permission>([
  "tree:read",
  "staff:manage",
  "settings:write",
]);
