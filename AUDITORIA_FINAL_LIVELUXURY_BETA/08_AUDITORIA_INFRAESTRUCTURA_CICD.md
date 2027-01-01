# 08 — Auditoría de Infraestructura, DevOps, CI/CD y Estabilidad

**Estado:** CI/CD Local `PASS` | Infraestructura Viva y Soak 72h `BLOCKED` / `NOT_EXECUTED`

## 1. Controles Verificados (`PASS`)

- **Contenedor y Render:** `Dockerfile` endurecido (`USER node`, `HEALTHCHECK`), `.dockerignore` activo, `render.yaml` con `NODE_ENV=staging`, `ENFORCE_STRICT_SESSION_AUTH="true"`, `PAYMENT_MODE="sandbox"`, `REAL_PAYMENTS_ENABLED="false"`, `BROADCAST_ENABLED="false"`.
- **Pipeline CI/CD (`.github/workflows/ci-release-pipeline.yml`):** `permissions: contents: read`, triggers `pull_request` + `push` (`master`, `main`, `feat/**`), verificación de paridad HTML, guarda de banderas en `render.yaml`, `npm test`, Python AI `unittest`, Semgrep, Trivy FS/Image, `upload-artifact@v4` y `production-gate` manual.
- **Capacidad Local Medida (instancia única sandbox):** Carga progresiva hasta `100` concurrentes HTTP (`800/800` OK, `1,625.5 req/s`, `p50=50.44ms`, `p95=100.07ms`, `RSS=175.8 MB`, `0` errores).

## 2. Bloqueadores de Infraestructura (`BLOCKED` / `NOT_EXECUTED`)

- **PROD-01 / DR:** Sin Cloud SQL PostgreSQL 16, Redis 7, GCP Secret Manager ni `pg_dump`/`psql`/`redis-cli`/`gcloud`/`docker` locales (`CLOUD_DB_CLI_NOT_AVAILABLE`; `DR_NOT_READY`).
- **SCAL-01 / SCAL-02:** Estado en memoria local (`Map`/`Set` y `/ws/chat-ops`) impide escalado multi-instancia (`SCALABILITY_NOT_READY`).
- **SOAK-72H:** `NOT_EXECUTED` (solo sonda local de 9s + 3s ejecutada; 72h continuas en staging pendientes).
- **CI Remoto:** Ejecución real de Semgrep, Trivy, Docker build y OWASP ZAP en GitHub Actions `BLOCKED` hasta push autorizado.
