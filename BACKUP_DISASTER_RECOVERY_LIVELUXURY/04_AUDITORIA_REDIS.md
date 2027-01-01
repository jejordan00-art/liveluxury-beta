# 04. Auditoría de Redis

- **Implementado en repositorio:** `packages/database/redis-adapter.ts` (revocation list, rate limit, TTL).
- **Regla arquitectónica verificada:** **Redis NO es fuente de verdad** para saldos financieros ni identidad (que pertenecen al ledger y PostgreSQL).
- **Persistencia y recuperación:** Los datos en Redis son efímeros/reconstruibles (re-autenticación tras pérdida de caché). Para producción en Cloud Memorystore (`PROD-01` -> `BLOCKED`), se recomienda RDB/AOF según tier y límites `maxmemory` con política `volatile-lru` para no evictar claves críticas antes de su TTL.
