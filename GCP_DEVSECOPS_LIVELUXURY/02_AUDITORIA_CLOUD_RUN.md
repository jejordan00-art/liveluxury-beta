# 02 — Auditoría de Google Cloud Run

**Estado de inspección en vivo en GCP:** `BLOCKED` (sin `gcloud` CLI ni acceso autenticado al proyecto GCP).

## Configuración Verificada en Código (`Dockerfile` / `render.yaml`)
- Puerto `8080`, `HOST=0.0.0.0`, usuario no root `USER node`, `HEALTHCHECK` sobre `/health`.
- Flags obligatorios preservados: `ENFORCE_STRICT_SESSION_AUTH=true`, `REAL_PAYMENTS_ENABLED=false`, `PAYMENT_MODE=sandbox`, `BROADCAST_ENABLED=false`.

## Configuración Objetivo Recomendada para Cloud Run (Staging / Producción)
- **Ingress:** `all` detrás de Cloud Armor / Load Balancer HTTPS para API pública; servicios internos (`ai-service`) con `--ingress=internal`.
- **Escalado y Límites:** Staging `min-instances=0..1`, `max-instances=3`, `cpu=1`, `memory=512Mi`, `concurrency=80`, `timeout=300s`. Producción `min-instances>=1` para evitar cold starts en auth/WebSockets.
- **Probes:** Startup/Readiness probe en `GET /health` y rutas administrativas protegidas por backend RBAC (`401`/`403`).
- **Comandos pendientes de ejecución con acceso GCP (`roles/run.viewer`):** `gcloud run services describe liveluxury-beta --region=us-east1`.
