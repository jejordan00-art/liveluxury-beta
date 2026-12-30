-- Migration 001: Alinear roles MODERATOR y SUPER_ADMIN, añadir índices de rendimiento y habilitar RLS base
-- Segura, aditiva y reversible (ver 001_roles_indexes_rls.down.sql)

BEGIN;

-- 1. Ampliar CHECK de users.role para soportar los 6 roles operativos + MONITOR + ANONYMOUS
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users
  ADD CONSTRAINT users_role_check
  CHECK (role IN ('VIEWER', 'MODEL', 'STUDIO', 'MONITOR', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN', 'ANONYMOUS'));

-- 2. Índices faltantes para evitar sequential scans en consultas por estudio, suscripción e infracciones
CREATE INDEX IF NOT EXISTS idx_settlements_studio_id ON settlements(studio_id);
CREATE INDEX IF NOT EXISTS idx_settlements_model_user_id ON settlements(model_user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_viewer ON user_subscriptions(viewer_user_id);
CREATE INDEX IF NOT EXISTS idx_infractions_target ON infractions(target_user_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_owner ON media_assets(owner_user_id);

-- 3. Row Level Security (RLS) base para aislamiento por usuario y estudio
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS wallets_owner_isolation ON wallets;
CREATE POLICY wallets_owner_isolation ON wallets
  USING (
    user_id = current_setting('app.current_user_id', true)
    OR current_setting('app.current_role', true) IN ('ADMIN', 'SUPER_ADMIN')
  );

ALTER TABLE studio_model_relationships ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS studio_rel_isolation ON studio_model_relationships;
CREATE POLICY studio_rel_isolation ON studio_model_relationships
  USING (
    model_user_id = current_setting('app.current_user_id', true)
    OR studio_id = current_setting('app.current_studio_id', true)
    OR current_setting('app.current_role', true) IN ('ADMIN', 'SUPER_ADMIN')
  );

COMMIT;
