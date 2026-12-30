# 03 — Configuración de Redis 7 (Google Cloud Memorystore)

**Estado:** `BLOQUEADA_EXTERNA` (pendiente de acceso GCP y aprobación presupuestaria).

## Servicio Compatible
- **Servicio:** Google Cloud Memorystore for Redis (`REDIS_7_0`) en `us-east1` (tier `BASIC` 1 GB para staging; `STANDARD_HA` para producción).
- **Red y Seguridad:**
  - Conectividad privada vía VPC (`--network=default`) sin exposición pública.
  - `--enable-auth` (contraseña en Secret Manager) y `--transit-encryption-mode=SERVER_AUTHENTICATION` (`rediss://`).
- **Política de Memoria y Expiración:**
  - `maxmemory-policy = volatile-lru` (evicta solo claves con TTL sin tocar claves críticas vigentes).
  - Prefijo aislado por entorno (`liveluxury:staging:`, `liveluxury:production:`).

## Comportamiento ante Indisponibilidad de Redis
- `packages/database/redis-adapter.ts` implementa expiración local, prefijo por entorno y `isTokenRevoked('') === true` (fail-closed).
- Si Redis cae en staging/producción:
  1. `ENFORCE_STRICT_SESSION_AUTH=true` permanece **siempre activo** (la verificación criptográfica HMAC/JWT del token en `AuthEngine` no depende de Redis).
  2. Ningún dato financiero se pierde porque el ledger reside exclusivamente en PostgreSQL 16.
  3. `/health` reporta `services.redis = "disconnected"` (`status: "degraded"`).

## Comando `gcloud` Reproducible (Requiere `roles/redis.admin`)
```bash
gcloud redis instances create liveluxury-redis7-staging \
  --region=us-east1 \
  --tier=basic \
  --size=1 \
  --redis-version=redis_7_0 \
  --network=default \
  --enable-auth \
  --transit-encryption-mode=SERVER_AUTHENTICATION \
  --redis-config=maxmemory-policy=volatile-lru
```
