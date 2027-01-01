-- 004_model_studio_double_verification.down.sql
-- Rollback seguro de migración 004.

DROP TABLE IF EXISTS withdrawal_requests;
DROP TABLE IF EXISTS studio_model_consented_links;
DROP TABLE IF EXISTS studio_verifications;
DROP TABLE IF EXISTS protected_documents;
DROP TABLE IF EXISTS model_persons;
DROP TABLE IF EXISTS model_accounts;
