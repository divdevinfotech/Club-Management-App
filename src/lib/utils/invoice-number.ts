/**
 * Tenant-scoped invoice numbering (Rule 8).
 * Uses a per-tenant counter to produce stable, gap-free sequences
 * like `INV-0001`. The actual counter increment happens inside a
 * Postgres transaction with `LOCK TABLE invoice_counters` to avoid
 * duplicates under concurrency — see the SQL migration.
 */
export function formatInvoiceNumber(prefix: string, n: number): string {
  return `${prefix}-${String(n).padStart(4, "0")}`;
}
