# 09 — Monitoreo y Alertas (Cloud Monitoring & Logging)

**Estado de activación en GCP:** `BLOQUEADA_EXTERNA` (pendiente de acceso al proyecto GCP).

## Métricas y Umbrales Recomendados
- **Cloud SQL PostgreSQL 16:**
  - Conexiones activas `> 80%` del pool configurado (`max_connections`), CPU `> 80%` durante 5 min, memoria libre `< 15%`, uso de disco `> 80%`, `deadlocks > 0` y latencia de consultas lentas (`log_min_duration_statement = 500ms`).
- **Memorystore Redis 7:**
  - Uso de memoria `> 80%`, `evicted_keys > 0` inesperado en claves de revocación, latencia `p99 > 20 ms`, errores de conexión y disponibilidad `< 99.9%`.
- **Cloud Run:**
  - Tasa de HTTP `5xx > 1%`, latencia `p95 > 500 ms`, reinicios de contenedor (`OOM` / fallos `/health`) y saturación de concurrencia.
- **Privacidad en Logs:** Prohibido registrar `DATABASE_URL`, `REDIS_URL`, contraseñas, tokens de sesión o PII en Cloud Logging.
