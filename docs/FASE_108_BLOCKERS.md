# FASE 108 — BLOCKERS & PRODUCTION GATES

- **Estado de Producción**: `NOT READY FOR PRODUCTION (BLOCKED)`.
- **Bloqueadores Activos**:
  1. `broadcast_enabled = false` y `broadcast_resolution_selection_enabled = false` (exclusivo `SUPER_ADMIN`, máx `1920x1080`).
  2. `realMoneyEnabled = false` (recargas en modo sandbox únicamente).
  3. Infraestructura distribuida multi-nodo (Redis Pub/Sub / cluster WS) pendiente para producción a gran escala; actualmente broker WS en instancia única.
