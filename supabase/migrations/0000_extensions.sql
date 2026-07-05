-- ============================================================================
-- Extensions required by the schema
-- ============================================================================
-- pgcrypto provides gen_random_uuid() used as the default for all UUID PKs.
-- On Supabase this is pre-enabled; for local Postgres run it explicitly.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
