# 02. Inventario de Arquitectura Escalable (Implementada vs Propuesta)

| Componente | Tecnología | Estado real | Escalabilidad horizontal |
| --- | --- | --- | --- |
| Frontend público | `platform_showcase.html` / `index.html` (~`3.14 MB`) | Implementado (`VERIFIED`) | Estático/CDN-friendly (pendiente dividir monolito `OBS-FE-01`) |
| Backend API | Node.js (`apps/api/src/main.ts`) | Implementado (`VERIFIED` en 1 instancia) | Bloqueada sin DB/Redis compartidos en vivo |
| Microservicio AI | Python FastAPI/Starlette (`apps/ai-service`) | Implementado (`5/5 OK`) | Stateless por petición; escalable tras balanceador |
| PostgreSQL 16 | `packages/database/*` (`001`/`002` RLS) | Implementado en código / `BLOCKED` en vivo | Requiere Cloud SQL + pool (`PROD-01`) |
| Redis 7 | `packages/database/redis-adapter.ts` | Implementado en código / `BLOCKED` en vivo | Requiere Memorystore + Pub/Sub para WS multi-instancia |
| WebSocket / Chat | `/ws/chat-ops` en `main.ts` | Sandbox probado (`streaming-chat-privacy.test.ts`) | Requiere adaptador Pub/Sub (Redis) para múltiples instancias |
| Streaming / WebRTC | LiveKit SFU + `coturn` (`BROADCAST_ENABLED=false`) | Tokens/orquestación en código / `BLOCKED` en vivo | Requiere nodos SFU + TURN dedicados (`PROD-03`) |
| CI/CD | `.github/workflows/ci-release-pipeline.yml`, `Dockerfile`, `render.yaml` | Configurado | Pendiente de ejecución remota |
