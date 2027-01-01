# 11. Escalabilidad Horizontal

| Componente | ¿Listo para múltiples instancias hoy? | Requisitos previos para escalar horizontalmente |
| --- | --- | --- |
| Frontend estático (`index.html`) | Sí (CDN/Cloud Run) | Ninguno crítico |
| Microservicio Python AI (`apps/ai-service`) | Sí (stateless) | Balanceador interno + `INTERNAL_AI_API_KEY` compartido |
| Backend API (`apps/api/src/main.ts`) | **No en vivo** (mientras use `Map`/`Set` locales) | Conectar Cloud SQL PG 16 + Redis 7 (`PROD-01`) y eliminar estado local en `AuthService`, `LedgerEngine`, `ControlledBetaLaunchEngine`, `SupportOperationsHub` |
| WebSocket `/ws/chat-ops` | **No en vivo** | Añadir Redis Pub/Sub para fan-out entre réplicas |
| LiveKit SFU / `coturn` | **No en vivo** | Despliegue dedicado multi-nodo (`PROD-03`) |
