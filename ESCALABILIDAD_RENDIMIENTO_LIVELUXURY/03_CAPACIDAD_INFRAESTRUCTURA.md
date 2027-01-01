# 03. Capacidad Actual de Infraestructura

- **Entorno medido:** Proceso Node.js local único (`bootstrap(0)`), `RSS` entre `114.2 MB` (`10` conc.) y `175.8 MB` (`100` conc.), `heapUsed` entre `27.7 MB` y `51.6 MB`.
- **Configuración de despliegue en repo:** `render.yaml` (`plan: free`, `runtime: docker`, `RATE_LIMIT_MAX_PER_MIN=300`) y `Dockerfile` (`USER node`, `HEALTHCHECK`).
- **Limitación honesta:** No hay acceso a métricas reales de Cloud Run, CPU/cuotas GCP ni instancias Cloud SQL/Redis en vivo (`PROD-01` -> `BLOCKED`). No se inventan especificaciones de servidores cloud.
