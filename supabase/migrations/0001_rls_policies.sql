-- ============================================================================
-- Multi-tenant RLS policies (Rule 7: "Closed Room" isolation)
-- ============================================================================
-- Run AFTER the Drizzle-generated schema migration so all tables exist.
-- Drizzle manages table shapes; this file owns the security layer.
-- ============================================================================

-- Helper that reads the per-request tenant context set by the app via
--   SELECT set_config('app.tenant_id', $tenantId, true)
-- Returns NULL when unset (which denies all rows under the USING policy).
CREATE OR REPLACE FUNCTION app.tenant_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid
$$;

-- Every tenant-scoped table gets the same isolation policy.
-- Tables without tenant_id (e.g. auth.users) are intentionally NOT listed.
DO $$
DECLARE
  t TEXT;
  tenant_tables TEXT[] := ARRAY[
    'users','staff_invitations','invoice_counters',
    'clients',
    'products','inventory_locations','product_stock',
    'clubs',
    'attendance','prepaid_memberships',
    'sales','sale_items',
    'payments','payment_settlements',
    'weight_analysis'
  ];
BEGIN
  FOREACH t IN ARRAY tenant_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format(
      'DROP POLICY IF EXISTS tenant_isolation ON %I;', t
    );
    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I
         USING (tenant_id = app.tenant_id())
         WITH CHECK (tenant_id = app.tenant_id());',
      t
    );
  END LOOP;
END $$;

-- ============================================================================
-- Invoice counter allocation (Rule 8)
-- ============================================================================
-- Atomic, gap-resistant invoice number allocation. The app calls this inside
-- the same transaction that inserts the sale row.
--   SELECT allocate_invoice_number($tenantId);
-- Returns the formatted string, e.g. 'INV-0007'.
CREATE OR REPLACE FUNCTION allocate_invoice_number(p_tenant uuid)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_prefix TEXT;
  v_next   INT;
  v_result TEXT;
BEGIN
  LOCK TABLE invoice_counters IN ACCESS EXCLUSIVE MODE;

  INSERT INTO invoice_counters (tenant_id, last_number, prefix)
  VALUES (p_tenant, 1, 'INV')
  ON CONFLICT (tenant_id) DO UPDATE
    SET last_number = invoice_counters.last_number + 1
  RETURNING prefix, last_number INTO v_prefix, v_next;

  v_result := v_prefix || '-' || lpad(v_next::text, 4, '0');
  RETURN v_result;
END;
$$;

-- ============================================================================
-- Pending balance sync (Rules 9, 10)
-- ============================================================================
-- Keeps clients.total_pending and sales.pending_amount consistent with
-- payments. The app should call refresh_client_pending($clientId) after any
-- payment or settlement change, inside the same transaction.
CREATE OR REPLACE FUNCTION refresh_client_pending(p_client uuid)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Recompute each invoice's pending amount from its paid allocations.
  UPDATE sales s
    SET pending_amount = s.total_amount - COALESCE(
      (SELECT SUM(ps.amount_allocated)
         FROM payment_settlements ps
        WHERE ps.sale_id = s.id), 0),
    status = CASE
      WHEN (s.total_amount - COALESCE(
        (SELECT SUM(ps.amount_allocated) FROM payment_settlements ps
          WHERE ps.sale_id = s.id), 0)) <= 0 THEN 'paid'
      WHEN COALESCE(
        (SELECT SUM(ps.amount_allocated) FROM payment_settlements ps
          WHERE ps.sale_id = s.id), 0) > 0 THEN 'partial'
      ELSE 'pending'
    END
    WHERE s.client_id = p_client;

  -- Roll the per-invoice pending up to the client profile.
  UPDATE clients c
    SET total_pending = COALESCE(
      (SELECT SUM(s.pending_amount) FROM sales s
        WHERE s.client_id = c.id AND s.status <> 'paid'), 0)
    WHERE c.id = p_client;
END;
$$;
