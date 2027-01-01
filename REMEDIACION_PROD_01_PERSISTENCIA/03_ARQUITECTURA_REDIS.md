# 03 — Arquitectura Redis 7

- **Rol en la arquitectura (`packages/database/redis-adapter.ts`):** Componente complementario exclusivo para revocación de tokens (`revoked:<tokenHash>`), rate limiting por ventana (`rl:<bucketKey>`) y caché JSON efímero (`cache:<key>`) con prefijo `liveluxury:<env>:`.
- **Prohibición estricta:** Redis **nunca** se utiliza como única fuente de verdad para `wallets`, `ledger`, pagos, comisiones, usuarios ni auditoría.
- **Resiliencia y Fail-Closed:**
  - Si Redis deja de estar disponible (`isAvailable() === false`), `isTokenRevoked` falla cerrado (`true`) y `revokeSessionToken` lanza `REDIS_FAIL_CLOSED_AUTH`.
  - La caché no crítica (`getCacheJson` / `setCacheJson`) degrada de forma segura (`null` / no-op) sin perder operaciones financieras ni saltar autorización.
- **Configuración Staging/Local (`docker-compose.yml`):** `redis:7.4-alpine` con `--appendonly yes`, `--maxmemory 256mb`, `--maxmemory-policy allkeys-lru`, `--requirepass` y sin exposición de puerto al exterior (solo red interna `liveluxury_internal`).
