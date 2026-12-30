# 10 — Monitoreo y Alertas (Cloud Monitoring & Logging)

**Estado de activación en GCP:** `BLOCKED` (sin acceso al proyecto GCP).

## Alertas Obligatorias Antes de Producción
- **Cloud Run:** HTTP `5xx > 1%`, latencia `p95 > 500 ms`, reinicios de contenedor (`OOM` / fallo `/health`), picos `401/403` repetidos.
- **PostgreSQL 16 (Cloud SQL):** Conexiones `> 80%`, CPU `> 80%`, disco `> 80%`, `deadlocks > 0`, errores de pool.
- **Redis 7 (Memorystore):** Memoria `> 80%`, evicciones inesperadas, errores de conexión.
- **Seguridad de Logs:** Prohibido registrar contraseñas, tokens completos, PII o datos de tarjetas.
