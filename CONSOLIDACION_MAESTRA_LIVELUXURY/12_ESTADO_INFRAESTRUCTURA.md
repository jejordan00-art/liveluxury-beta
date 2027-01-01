# 12. Estado de Infraestructura

| Componente | Código existente | Configuración existente | Desplegado / Operativo / Probado en vivo |
| --- | --- | --- | --- |
| Backend Node.js + Python AI | Sí (`apps/api`, `apps/ai-service`) | Sí (`Dockerfile`, `.dockerignore`, `render.yaml`) | Probado localmente (`1874/1874`, `5/5`, carga `2,476.6 req/s`); Cloud Run live `BLOCKED` |
| PostgreSQL 16 (Cloud SQL) | Sí (`postgres-adapter.ts`, `001`, `002`) | Sí (`db-config.ts`) | **No probado en vivo** (`PROD-01` -> `BLOCKED`) |
| Redis 7 (Memorystore) | Sí (`redis-adapter.ts`) | Sí (`db-config.ts`) | **No probado en vivo** (`PROD-01` -> `BLOCKED`) |
| LiveKit SFU + `coturn` | Sí (`livekit-sfu-service.ts`, `livekit-sfu-orchestrator.ts`) | Sí (`BROADCAST_ENABLED=false`) | **No desplegado en vivo** (`PROD-03` -> `BLOCKED`) |
| CI/CD y Escaneos (Semgrep/Trivy/ZAP) | Sí (`.github/workflows/ci-release-pipeline.yml`) | Sí | Pendiente de ejecución remota en GitHub Actions |
| Monitoreo, Logs y Backups GCP | Motores internos (`Fase 123`, `Fase 133`) | Parcial | **No probado en GCP en vivo** (`PROD-01` -> `BLOCKED`) |
