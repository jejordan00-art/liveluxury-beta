-- 003_operational_persistence_tables.sql
-- Tablas operativas persistentes para Soporte, Moderación, Beta Privada, Consentimientos Legales y Migraciones.
-- PostgreSQL 16+ | Idempotente (CREATE TABLE IF NOT EXISTS) | Tipos VARCHAR(64) compatibles con schema.sql

CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(32) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  checksum_sha256 VARCHAR(64) NOT NULL,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_sessions (
  session_id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(128) NOT NULL UNIQUE,
  role VARCHAR(32) NOT NULL,
  revoked BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id);

CREATE TABLE IF NOT EXISTS support_tickets (
  id VARCHAR(64) PRIMARY KEY,
  requester_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
  requester_role VARCHAR(32) NOT NULL,
  studio_id VARCHAR(64) REFERENCES studios(id),
  category VARCHAR(64) NOT NULL,
  priority VARCHAR(16) NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  status VARCHAR(32) NOT NULL CHECK (status IN ('OPEN', 'IN_PROGRESS', 'WAITING_USER', 'ESCALATED', 'RESOLVED', 'CLOSED')),
  subject VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  messages_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_support_tickets_user ON support_tickets(requester_user_id, status);

CREATE TABLE IF NOT EXISTS financial_claims (
  id VARCHAR(64) PRIMARY KEY,
  ticket_id VARCHAR(64) REFERENCES support_tickets(id) ON DELETE SET NULL,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id),
  amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
  currency VARCHAR(8) NOT NULL DEFAULT 'USD',
  status VARCHAR(32) NOT NULL,
  sandbox_only BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS safety_reports (
  id VARCHAR(64) PRIMARY KEY,
  reporter_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
  target_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
  reason VARCHAR(64) NOT NULL,
  details TEXT NOT NULL,
  status VARCHAR(32) NOT NULL CHECK (status IN ('OPEN', 'UNDER_REVIEW', 'ACTION_TAKEN', 'DISMISSED')),
  moderator_decision TEXT,
  reviewed_by VARCHAR(64) REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_safety_reports_target ON safety_reports(target_user_id, status);

CREATE TABLE IF NOT EXISTS user_restrictions (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id),
  blocked_target_id VARCHAR(64) REFERENCES users(id),
  restriction_type VARCHAR(32) NOT NULL,
  reason TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS beta_invitations (
  code VARCHAR(64) PRIMARY KEY,
  cohort_id VARCHAR(64) NOT NULL,
  invited_email VARCHAR(255) NOT NULL,
  assigned_role VARCHAR(32) NOT NULL,
  status VARCHAR(32) NOT NULL CHECK (status IN ('ISSUED', 'REDEEMED', 'REVOKED', 'EXPIRED')),
  redeemed_by_user_id VARCHAR(64) REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS beta_incidents (
  id VARCHAR(64) PRIMARY KEY,
  severity VARCHAR(16) NOT NULL CHECK (severity IN ('SEV1', 'SEV2', 'SEV3', 'SEV4')),
  title VARCHAR(200) NOT NULL,
  status VARCHAR(32) NOT NULL CHECK (status IN ('OPEN', 'MITIGATING', 'RESOLVED')),
  reported_by VARCHAR(64) REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS legal_acceptances (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id),
  document_type VARCHAR(64) NOT NULL,
  document_version VARCHAR(32) NOT NULL,
  ip_hash VARCHAR(64) NOT NULL,
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, document_type, document_version)
);
