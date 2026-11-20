-- =========================================================================
-- LIVELUXURY COLOMBIA - ESQUEMA DE BASE DE DATOS POSTGRESQL (PRODUCCIÓN)
-- Arquitectura Relacional ACID, Doble Entrada Contable y Control RBAC Integral
-- Conforme a Leyes 679/2001, 1336/2009, 1581/2012 de Colombia y USC 2257
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -------------------------------------------------------------
-- 1. IDENTIDAD, USUARIOS Y ROLES (5 ROLES FORMALES)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- scrypt / argon2id
    role VARCHAR(32) NOT NULL CHECK (role IN ('VIEWER', 'MODEL', 'STUDIO', 'MONITOR', 'ADMIN', 'ANONYMOUS')),
    display_name VARCHAR(128) NOT NULL,
    avatar_url VARCHAR(512),
    loyalty_level VARCHAR(32) DEFAULT 'NUEVO' CHECK (loyalty_level IN ('NUEVO', 'BRONCE', 'PLATA', 'ORO', 'DIAMANTE', 'VIP')),
    hide_loyalty_level BOOLEAN DEFAULT FALSE,
    is_age_verified BOOLEAN DEFAULT FALSE,
    kyc_status VARCHAR(32) DEFAULT 'NOT_SUBMITTED' CHECK (kyc_status IN ('NOT_SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'SUSPENDED')),
    country VARCHAR(2) DEFAULT 'CO',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- -------------------------------------------------------------
-- 2. GESTIÓN DE ESTUDIOS WEBCAM (KYB Y OPERACIONES)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS studios (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    legal_name VARCHAR(255) NOT NULL,
    nit_rut VARCHAR(64) UNIQUE NOT NULL,
    camera_commerce_doc_url VARCHAR(512),
    rut_doc_url VARCHAR(512),
    owner_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    verification_status VARCHAR(32) DEFAULT 'UNDER_REVIEW' CHECK (verification_status IN ('NOT_SUBMITTED', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED')),
    default_model_split_pct NUMERIC(5,2) DEFAULT 75.00 CHECK (default_model_split_pct >= 50.00 AND default_model_split_pct <= 95.00),
    payout_bank_account JSONB,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -------------------------------------------------------------
-- 3. PERFILES DE MODELOS Y AFILIACIONES CON ESTUDIOS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS creator_profiles (
    user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    stage_name VARCHAR(128) NOT NULL,
    bio_html TEXT, -- Sanitizado con DOMPurify
    cover_image_url VARCHAR(512),
    studio_id VARCHAR(64) REFERENCES studios(id) ON DELETE SET NULL,
    is_live BOOLEAN DEFAULT FALSE,
    active_room_id VARCHAR(64),
    private_rate_per_minute INT DEFAULT 60 CHECK (private_rate_per_minute >= 10),
    group_rate_per_minute INT DEFAULT 20 CHECK (group_rate_per_minute >= 5),
    password_private_rate_per_minute INT DEFAULT 60,
    allow_dms BOOLEAN DEFAULT TRUE,
    dm_cost_tokens INT DEFAULT 0,
    blocked_cities TEXT[] DEFAULT ARRAY[]::TEXT[],
    blocked_regions TEXT[] DEFAULT ARRAY[]::TEXT[],
    blocked_countries TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS studio_model_relationships (
    id VARCHAR(64) PRIMARY KEY,
    studio_id VARCHAR(64) NOT NULL REFERENCES studios(id) ON DELETE RESTRICT,
    model_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    model_split_pct NUMERIC(5,2) NOT NULL,
    studio_split_pct NUMERIC(5,2) NOT NULL,
    agreement_status VARCHAR(32) DEFAULT 'PENDING_ACCEPTANCE' CHECK (agreement_status IN ('PENDING_ACCEPTANCE', 'ACTIVE', 'TERMINATED', 'REJECTED')),
    terms_hash VARCHAR(128) NOT NULL,
    invited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    accepted_at TIMESTAMP WITH TIME ZONE,
    terminated_at TIMESTAMP WITH TIME ZONE
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_active_studio_model ON studio_model_relationships(studio_id, model_user_id) WHERE agreement_status = 'ACTIVE';

-- -------------------------------------------------------------
-- 4. PERSONAL DE MONITOREO Y ASIGNACIONES
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS studio_monitors (
    id VARCHAR(64) PRIMARY KEY,
    studio_id VARCHAR(64) NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS monitor_assignments (
    id VARCHAR(64) PRIMARY KEY,
    monitor_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    model_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS supervised_support_sessions (
    id VARCHAR(64) PRIMARY KEY,
    studio_id VARCHAR(64) NOT NULL REFERENCES studios(id),
    monitor_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
    model_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
    room_id VARCHAR(64) NOT NULL,
    reason TEXT NOT NULL,
    actions_performed JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP WITH TIME ZONE
);

-- -------------------------------------------------------------
-- 5. BILLETERAS SEGREGADAS Y CONTABILIDAD DE DOBLE ENTRADA
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wallets (
    user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
    purchased_balance BIGINT NOT NULL DEFAULT 0 CHECK (purchased_balance >= 0),
    earned_balance BIGINT NOT NULL DEFAULT 0 CHECK (earned_balance >= 0),
    promo_balance BIGINT NOT NULL DEFAULT 0 CHECK (promo_balance >= 0),
    escrow_balance BIGINT NOT NULL DEFAULT 0 CHECK (escrow_balance >= 0),
    held_balance BIGINT NOT NULL DEFAULT 0 CHECK (held_balance >= 0),
    currency VARCHAR(10) NOT NULL DEFAULT 'TEST',
    version INT NOT NULL DEFAULT 1,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ledger_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    idempotency_key VARCHAR(128) UNIQUE NOT NULL,
    entry_number BIGSERIAL,
    transaction_type VARCHAR(64) NOT NULL, -- TIP, PRIVATE_MINUTE, FAUCET, PURCHASE, SETTLEMENT
    source_wallet VARCHAR(64) NOT NULL,
    destination_wallet VARCHAR(64) NOT NULL,
    amount BIGINT NOT NULL CHECK (amount > 0),
    platform_fee BIGINT DEFAULT 0 CHECK (platform_fee >= 0),
    studio_fee BIGINT DEFAULT 0 CHECK (studio_fee >= 0),
    creator_net BIGINT NOT NULL CHECK (creator_net >= 0),
    status VARCHAR(32) NOT NULL DEFAULT 'POSTED' CHECK (status IN ('PENDING', 'POSTED', 'REVERSED', 'FAILED')),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ledger_source ON ledger_transactions(source_wallet);
CREATE INDEX IF NOT EXISTS idx_ledger_dest ON ledger_transactions(destination_wallet);
CREATE INDEX IF NOT EXISTS idx_ledger_created ON ledger_transactions(created_at);

-- -------------------------------------------------------------
-- 6. VERIFICACIONES DE IDENTIDAD KYC/KYB (SUMSUB / VERIFF)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(64) UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(32) NOT NULL DEFAULT 'SUMSUB' CHECK (provider IN ('SUMSUB', 'VERIFF', 'LOCAL_FALLBACK')),
    applicant_id VARCHAR(128),
    inspection_id VARCHAR(128),
    document_hash_hmac VARCHAR(64) NOT NULL,
    document_country VARCHAR(2) NOT NULL DEFAULT 'CO',
    calculated_age INT NOT NULL CHECK (calculated_age >= 18),
    liveness_score NUMERIC(4,3) CHECK (liveness_score >= 0.000 AND liveness_score <= 1.000),
    review_status VARCHAR(32) NOT NULL CHECK (review_status IN ('PENDING', 'INITIATED', 'APPROVED', 'REJECTED', 'SUSPENDED')),
    review_answer VARCHAR(32), -- GREEN, RED
    rejection_reasons JSONB,
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -------------------------------------------------------------
-- 7. GESTIÓN MULTIMEDIA (FOTOS Y VIDEOS CON SHARP Y FFMPEG)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS media_assets (
    id VARCHAR(64) PRIMARY KEY,
    creator_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media_type VARCHAR(16) NOT NULL CHECK (media_type IN ('PHOTO', 'VIDEO')),
    original_filename VARCHAR(255) NOT NULL,
    storage_path VARCHAR(512) NOT NULL,
    mime_type VARCHAR(64) NOT NULL,
    size_bytes BIGINT NOT NULL,
    thumbnail_path VARCHAR(512),
    webp_path VARCHAR(512),
    duration_seconds INT DEFAULT 0,
    is_free_preview BOOLEAN DEFAULT FALSE,
    price_tokens INT DEFAULT 0 CHECK (price_tokens >= 0),
    moderation_status VARCHAR(32) DEFAULT 'APPROVED' CHECK (moderation_status IN ('PENDING', 'APPROVED', 'FLAGGED', 'REJECTED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -------------------------------------------------------------
-- 8. SALAS, TRANSMISIONES Y MODERACIÓN DE SALA
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rooms (
    id VARCHAR(64) PRIMARY KEY,
    creator_user_id VARCHAR(64) UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    room_goal_description VARCHAR(255),
    room_goal_target INT DEFAULT 1000,
    room_goal_current INT DEFAULT 0,
    tip_menu_items JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT FALSE,
    active_viewers INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS room_moderators (
    room_id VARCHAR(64) NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_by VARCHAR(64) NOT NULL REFERENCES users(id),
    can_mute BOOLEAN DEFAULT TRUE,
    can_kick BOOLEAN DEFAULT TRUE,
    can_ban BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (room_id, user_id)
);

CREATE TABLE IF NOT EXISTS room_restrictions (
    id VARCHAR(64) PRIMARY KEY,
    room_id VARCHAR(64) NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    restriction_type VARCHAR(16) NOT NULL CHECK (restriction_type IN ('MUTE', 'KICK', 'BAN')),
    reason TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -------------------------------------------------------------
-- 9. PAQUETES, SUSCRIPCIONES Y PROMOCIONES AUTOMÁTICAS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS token_packages (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    tokens INT NOT NULL CHECK (tokens > 0),
    bonus_tokens INT NOT NULL DEFAULT 0,
    price_usd NUMERIC(8,2) NOT NULL CHECK (price_usd > 0),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS discount_campaigns (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    day_of_month INT NOT NULL CHECK (day_of_month IN (15, 30, 31)),
    discount_percentage NUMERIC(5,2) DEFAULT 0,
    bonus_tokens_percentage NUMERIC(5,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subscription_plans (
    id VARCHAR(64) PRIMARY KEY,
    plan_tier VARCHAR(32) NOT NULL CHECK (plan_tier IN ('BASICO', 'VIP', 'PREMIUM')),
    price_monthly_usd NUMERIC(8,2) NOT NULL,
    monthly_tokens INT NOT NULL,
    allows_private_dms BOOLEAN DEFAULT FALSE,
    badge_color VARCHAR(16) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS user_subscriptions (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id VARCHAR(64) NOT NULL REFERENCES subscription_plans(id),
    status VARCHAR(32) NOT NULL CHECK (status IN ('ACTIVE', 'CANCELLED', 'PAST_DUE')),
    current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    gateway_subscription_id VARCHAR(128),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -------------------------------------------------------------
-- 10. LIQUIDACIONES QUINCENALES Y DESEMBOLSOS BANCARIOS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settlements (
    id VARCHAR(64) PRIMARY KEY,
    batch_id VARCHAR(64) NOT NULL,
    period_label VARCHAR(32) NOT NULL, -- "2026-11-Q1"
    cutoff_date TIMESTAMP WITH TIME ZONE NOT NULL,
    entity_type VARCHAR(32) NOT NULL CHECK (entity_type IN ('STUDIO', 'INDEPENDENT_MODEL', 'STUDIO_MODEL')),
    entity_id VARCHAR(64) NOT NULL,
    gross_tokens BIGINT NOT NULL,
    platform_fee_tokens BIGINT NOT NULL,
    studio_share_tokens BIGINT NOT NULL,
    net_tokens_to_disburse BIGINT NOT NULL,
    held_tokens BIGINT NOT NULL DEFAULT 0,
    fiat_currency VARCHAR(10) NOT NULL DEFAULT 'COP',
    estimated_fiat_amount NUMERIC(12,2) NOT NULL,
    payout_status VARCHAR(32) NOT NULL CHECK (payout_status IN ('PENDING_APPROVAL', 'APPROVED', 'PAID', 'DISPUTED')),
    idempotency_key VARCHAR(128) UNIQUE NOT NULL,
    payout_reference VARCHAR(128),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    paid_at TIMESTAMP WITH TIME ZONE
);

-- -------------------------------------------------------------
-- 11. CATÁLOGO TIPIFICADO DE INFRACCIONES Y APELACIONES
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS infractions (
    id VARCHAR(64) PRIMARY KEY,
    incident_number VARCHAR(32) UNIQUE NOT NULL,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id),
    room_id VARCHAR(64),
    category VARCHAR(64) NOT NULL CHECK (category IN (
        'MINOR_SAFETY',
        'NON_VERIFIED_PARTICIPANT',
        'LACK_OF_CONSENT',
        'DOXXING_HARASSMENT',
        'EXTERNAL_CONTACT_LEAK',
        'TOKEN_FRAUD',
        'SPAM_PHISHING',
        'TERMS_VIOLATION'
    )),
    severity VARCHAR(16) NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    evidence_text TEXT NOT NULL,
    evidence_media_url VARCHAR(512),
    sanction_type VARCHAR(32) NOT NULL CHECK (sanction_type IN ('WARNING', 'MUTE', 'KICK', 'TEMP_SUSPENSION', 'PERMANENT_BAN')),
    status VARCHAR(32) NOT NULL DEFAULT 'RESOLVED' CHECK (status IN ('PENDING', 'RESOLVED', 'APPEALED', 'OVERTURNED')),
    resolved_by VARCHAR(64) NOT NULL REFERENCES users(id),
    legal_rule_reference VARCHAR(128) NOT NULL,
    hmac_signature VARCHAR(128) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS infraction_appeals (
    id VARCHAR(64) PRIMARY KEY,
    infraction_id VARCHAR(64) NOT NULL REFERENCES infractions(id) ON DELETE CASCADE,
    appellant_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
    appeal_reason TEXT NOT NULL,
    supporting_evidence_url VARCHAR(512),
    status VARCHAR(32) NOT NULL DEFAULT 'UNDER_REVIEW' CHECK (status IN ('UNDER_REVIEW', 'ACCEPTED', 'REJECTED')),
    reviewed_by VARCHAR(64) REFERENCES users(id),
    review_notes TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- -------------------------------------------------------------
-- 12. BITÁCORA LEGAL INMUTABLE (USC 2257 / COLOMBIA)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_user_id VARCHAR(64) NOT NULL,
    action VARCHAR(64) NOT NULL,
    target_resource VARCHAR(128) NOT NULL,
    details JSONB NOT NULL,
    ip_address VARCHAR(45),
    hmac_signature VARCHAR(128) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_logs(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);

-- =============================================================================
-- 13. TRADUCCIÓN MULTILINGÜE Y SUBTÍTULOS EN VIVO (10 IDIOMAS)
-- =============================================================================

CREATE TABLE IF NOT EXISTS user_translation_preferences (
    user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    preferred_language VARCHAR(8) NOT NULL DEFAULT 'es' CHECK (preferred_language IN ('es', 'en', 'pt', 'fr', 'de', 'it', 'ja', 'ko', 'zh', 'ar')),
    auto_translate_public_chat BOOLEAN NOT NULL DEFAULT TRUE,
    auto_translate_private_messages BOOLEAN NOT NULL DEFAULT FALSE,
    private_message_consent BOOLEAN NOT NULL DEFAULT FALSE,
    show_original_alongside BOOLEAN NOT NULL DEFAULT TRUE,
    live_audio_subtitles_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- 14. CONFIGURACIÓN AVANZADA DE CÁMARA, OBS STUDIO Y ETIQUETAS MODERADAS
-- =============================================================================

CREATE TABLE IF NOT EXISTS model_broadcast_configs (
    creator_user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    source_mode VARCHAR(32) NOT NULL DEFAULT 'BROWSER_WEBRTC' CHECK (source_mode IN ('BROWSER_WEBRTC', 'OBS_STUDIO', 'STREAMLABS_DESKTOP', 'EXTERNAL_RTMPS_WHIP')),
    effective_resolution VARCHAR(16) NOT NULL DEFAULT '1080p',
    fps INT NOT NULL DEFAULT 60,
    bitrate_kbps INT NOT NULL DEFAULT 4500,
    gpu_filters_json JSONB NOT NULL DEFAULT '{"enabled":true,"brightness":105,"contrast":108,"saturation":110,"sharpness":25}',
    obs_stream_key_hash VARCHAR(128),
    obs_key_version INT NOT NULL DEFAULT 1,
    obs_connection_status VARCHAR(32) NOT NULL DEFAULT 'DISCONNECTED',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS model_tags (
    id SERIAL PRIMARY KEY,
    creator_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tag_slug VARCHAR(48) NOT NULL,
    category VARCHAR(32) NOT NULL DEFAULT 'GENERAL',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(creator_user_id, tag_slug)
);

CREATE INDEX IF NOT EXISTS idx_model_tags_slug ON model_tags(tag_slug);

-- =============================================================================
-- 15. SISTEMA DE COLORES VIP TEMPORALES POR RECARGA (VIGENCIA 30 DÍAS)
-- =============================================================================

CREATE TABLE IF NOT EXISTS vip_reload_statuses (
    user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    current_tier VARCHAR(32) NOT NULL DEFAULT 'ESTANDAR' CHECK (current_tier IN ('ESTANDAR', 'BRONCE', 'PLATA', 'ORO', 'DIAMANTE_AZUL', 'VIP_MORADO')),
    active_color_hex VARCHAR(16) NOT NULL DEFAULT '#F5F5FA',
    last_reload_tokens BIGINT NOT NULL DEFAULT 0,
    last_reload_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(24) NOT NULL DEFAULT 'INACTIVE' CHECK (status IN ('INACTIVE', 'ACTIVE', 'EXPIRED', 'REVOKED_REFUND')),
    hide_vip_badge_publicly BOOLEAN NOT NULL DEFAULT FALSE,
    show_last_reload_date_publicly BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_vip_expires_at ON vip_reload_statuses(expires_at);

