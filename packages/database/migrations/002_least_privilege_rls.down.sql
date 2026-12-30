-- Rollback Migration 002 (sin pérdida de datos; revierte RLS adicional sin borrar tablas ni registros)

BEGIN;

DROP POLICY IF EXISTS verifications_owner_isolation ON verifications;
ALTER TABLE verifications NO FORCE ROW LEVEL SECURITY;
ALTER TABLE verifications DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ledger_tx_isolation ON ledger_transactions;
ALTER TABLE ledger_transactions NO FORCE ROW LEVEL SECURITY;
ALTER TABLE ledger_transactions DISABLE ROW LEVEL SECURITY;

ALTER TABLE studio_model_relationships NO FORCE ROW LEVEL SECURITY;
ALTER TABLE wallets NO FORCE ROW LEVEL SECURITY;

COMMIT;
