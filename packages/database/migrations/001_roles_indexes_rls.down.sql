-- Rollback Migration 001 (sin pérdida de datos; revierte políticas RLS e índices añadidos)

BEGIN;

DROP POLICY IF EXISTS studio_rel_isolation ON studio_model_relationships;
ALTER TABLE studio_model_relationships DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS wallets_owner_isolation ON wallets;
ALTER TABLE wallets DISABLE ROW LEVEL SECURITY;

DROP INDEX IF EXISTS idx_media_assets_owner;
DROP INDEX IF EXISTS idx_infractions_target;
DROP INDEX IF EXISTS idx_user_subscriptions_viewer;
DROP INDEX IF EXISTS idx_settlements_model_user_id;
DROP INDEX IF EXISTS idx_settlements_studio_id;

COMMIT;
