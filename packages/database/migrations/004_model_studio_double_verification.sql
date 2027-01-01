-- 004_model_studio_double_verification.sql
-- Tablas para doble verificación de modelos (múltiples personas), doble verificación de estudios,
-- documentos protegidos, vinculación consentida y retiros con retención legal.
-- PostgreSQL 16+ | Tipos VARCHAR(64) compatibles con schema.sql

CREATE TABLE IF NOT EXISTS model_accounts (
  model_account_id VARCHAR(64) PRIMARY KEY,
  owner_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
  display_name VARCHAR(128) NOT NULL,
  lifecycle_state VARCHAR(32) NOT NULL CHECK (lifecycle_state IN ('ACTIVE', 'SUSPENDED', 'UNLINKED', 'DEACTIVATED', 'RETAINED_FOR_COMPLIANCE')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS model_persons (
  person_id VARCHAR(64) PRIMARY KEY,
  model_account_id VARCHAR(64) NOT NULL REFERENCES model_accounts(model_account_id) ON DELETE CASCADE,
  bound_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
  full_name VARCHAR(128) NOT NULL,
  dob DATE NOT NULL,
  residence_country VARCHAR(4) NOT NULL,
  document_verification VARCHAR(32) NOT NULL,
  personal_identity_verification VARCHAR(32) NOT NULL,
  authorization_status VARCHAR(32) NOT NULL,
  consent_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  lifecycle_state VARCHAR(32) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_model_persons_account ON model_persons(model_account_id);

CREATE TABLE IF NOT EXISTS protected_documents (
  document_id VARCHAR(64) PRIMARY KEY,
  owner_type VARCHAR(32) NOT NULL,
  owner_id VARCHAR(64) NOT NULL,
  document_type VARCHAR(64) NOT NULL,
  issuing_country VARCHAR(4) NOT NULL,
  masked_number VARCHAR(64) NOT NULL,
  number_hmac VARCHAR(64) NOT NULL,
  encrypted_payload TEXT NOT NULL,
  issued_at DATE NOT NULL,
  expires_at DATE,
  review_status VARCHAR(32) NOT NULL,
  retention_until TIMESTAMPTZ NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS studio_verifications (
  studio_id VARCHAR(64) PRIMARY KEY REFERENCES studios(id) ON DELETE CASCADE,
  representative_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
  representative_verification VARCHAR(32) NOT NULL,
  organization_verification VARCHAR(32) NOT NULL,
  lifecycle_state VARCHAR(32) NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS studio_model_consented_links (
  link_id VARCHAR(64) PRIMARY KEY,
  studio_id VARCHAR(64) NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
  model_account_id VARCHAR(64) NOT NULL REFERENCES model_accounts(model_account_id) ON DELETE CASCADE,
  status VARCHAR(32) NOT NULL CHECK (status IN ('INVITED', 'ACTIVE', 'REJECTED', 'UNLINKED')),
  model_consent_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  invited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ,
  unlinked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS withdrawal_requests (
  request_id VARCHAR(64) PRIMARY KEY,
  target_type VARCHAR(16) NOT NULL CHECK (target_type IN ('MODEL', 'STUDIO')),
  target_id VARCHAR(64) NOT NULL,
  actor_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
  disposition VARCHAR(32) NOT NULL,
  status VARCHAR(32) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
