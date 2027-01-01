# 07. Redis y Estrategias de Caché

- **Implementado:** `packages/database/redis-adapter.ts` (revocation list, rate limiting, TTL, purga por patrón en `Fase 40`).
- **Regla de integridad:** Redis **no** sustituye controles RBAC ni es fuente de verdad financiera o de identidad.
- **Degradación y distribución:** En vivo permanece `BLOCKED` (`PROD-01`); al desplegar en múltiples instancias, `RATE_LIMIT_MAX_PER_MIN` y la lista de revocación JWT deben compartir Redis centralizado (`Memorystore`).
