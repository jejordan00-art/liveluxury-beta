-- Migration 002: Rol de aplicación de mínimo privilegio (NOBYPASSRLS) y endurecimiento RLS
-- Segura, aditiva y reversible (ver 002_least_privilege_rls.down.sql)
-- Compatible con PostgreSQL 16 (Cloud SQL)

BEGIN;

-- 1. Crear rol de aplicación no privilegiado (sin SUPERUSER ni BYPASSRLS)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'liveluxury_app') THEN
    CREATE ROLE liveluxury_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
END
$$;

-- 2. Permisos mínimos sobre esquema y tablas operativas (sin DDL)
GRANT USAGE ON SCHEMA public TO liveluxury_app;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO liveluxury_app;
REVOKE DELETE ON ledger_transactions, audit_logs FROM liveluxury_app;

-- 3. Endurecer políticas RLS con WITH CHECK en wallets y relaciones estudio-modelo
ALTER TABLE wallets FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS wallets_owner_isolation ON wallets;
CREATE POLICY wallets_owner_isolation ON wallets
  USING (
    user_id = current_setting('app.current_user_id', true)
    OR current_setting('app.current_role', true) IN ('ADMIN', 'SUPER_ADMIN')
  )
  WITH CHECK (
    user_id = current_setting('app.current_user_id', true)
    OR current_setting('app.current_role', true) IN ('ADMIN', 'SUPER_ADMIN')
  );

ALTER TABLE studio_model_relationships FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS studio_rel_isolation ON studio_model_relationships;
CREATE POLICY studio_rel_isolation ON studio_model_relationships
  USING (
    model_user_id = current_setting('app.current_user_id', true)
    OR studio_id = current_setting('app.current_studio_id', true)
    OR current_setting('app.current_role', true) IN ('ADMIN', 'SUPER_ADMIN')
  )
  WITH CHECK (
    model_user_id = current_setting('app.current_user_id', true)
    OR studio_id = current_setting('app.current_studio_id', true)
    OR current_setting('app.current_role', true) IN ('ADMIN', 'SUPER_ADMIN')
  );

-- 4. RLS en ledger_transactions y verifications (aislamiento financiero y KYC)
ALTER TABLE ledger_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ledger_transactions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS ledger_tx_isolation ON ledger_transactions;
CREATE POLICY ledger_tx_isolation ON ledger_transactions
  USING (
    from_user_id = current_setting('app.current_user_id', true)
    OR to_user_id = current_setting('app.current_user_id', true)
    OR current_setting('app.current_role', true) IN ('ADMIN', 'SUPER_ADMIN')
  );

ALTER TABLE verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE verifications FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS verifications_owner_isolation ON verifications;
CREATE POLICY verifications_owner_isolation ON verifications
  USING (
    user_id = current_setting('app.current_user_id', true)
    OR current_setting('app.current_role', true) IN ('MODERATOR', 'ADMIN', 'SUPER_ADMIN')
  );

COMMIT;
