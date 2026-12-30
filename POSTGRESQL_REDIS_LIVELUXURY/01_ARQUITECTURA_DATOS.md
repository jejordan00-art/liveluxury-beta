# 01 — Arquitectura de Datos (PostgreSQL 16 + Redis 7)

**Proyecto:** LiveLuxury Beta (`https://liveluxury-beta-81435484397.us-east1.run.app/#room`)  
**Región objetivo:** `us-east1` (misma región que Cloud Run staging para minimizar latencia intra-VPC).  
**Estado de provisión GCP:** `BLOQUEADA_EXTERNA` (`gcloud`, `psql`, `redis-cli` y `docker` no están instalados localmente y no se crean recursos pagos sin autorización).

## Diagrama de Comunicación

```mermaid
flowchart LR
  U["Usuarios / 6 Roles"] -->|HTTPS| CR["Cloud Run (Node.js Backend)"]
  CR -->|Secretos| SM["GCP Secret Manager"]
  CR -->|VPC Connector + TLS| SQL["Cloud SQL PostgreSQL 16 (Privado)"]
  CR -->|VPC Connector + AUTH/TLS| RED["Memorystore Redis 7 (Privado)"]
  CR -->|Métricas y Logs| OBS["Cloud Monitoring & Cloud Logging"]
```

## Separación de Responsabilidades

- **PostgreSQL 16 (Fuente de Verdad Persistente y Financiera):**
  - 26 tablas definidas en `packages/database/schema.sql`: `users`, `studios`, `creator_profiles`, `studio_model_relationships`, `studio_monitors`, `monitor_assignments`, `supervised_support_sessions`, `wallets`, `ledger_transactions`, `verifications`, `media_assets`, `rooms`, `room_moderators`, `room_restrictions`, `token_packages`, `discount_campaigns`, `subscription_plans`, `user_subscriptions`, `settlements`, `infractions`, `infraction_appeals`, `audit_logs`, `user_translation_preferences`, `model_broadcast_configs`, `model_tags`, `vip_reload_statuses`.
- **Redis 7 (Estado Efímero, Caché y Revocación Distribuida):**
  - Lista de revocación de tokens (`revoked:<hash>`), contadores de rate limiting (`rl:<bucket>`), caché JSON no financiero (`cache:<key>`).
  - **Regla estricta:** Redis nunca es fuente única de verdad financiera ni desactiva `ENFORCE_STRICT_SESSION_AUTH=true` en caso de caída.
