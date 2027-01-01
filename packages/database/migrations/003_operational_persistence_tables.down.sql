-- 003_operational_persistence_tables.down.sql
-- Rollback seguro de tablas operativas añadidas en migración 003 (no toca schema.sql base ni 001/002).

DROP TABLE IF EXISTS legal_acceptances;
DROP TABLE IF EXISTS beta_incidents;
DROP TABLE IF EXISTS beta_invitations;
DROP TABLE IF EXISTS user_restrictions;
DROP TABLE IF EXISTS safety_reports;
DROP TABLE IF EXISTS financial_claims;
DROP TABLE IF EXISTS support_tickets;
DROP TABLE IF EXISTS user_sessions;
DROP TABLE IF EXISTS schema_migrations;
