# 09 — Métricas Operativas Reales

Implementadas en `SupportOperationsHub.getOperationalMetrics()` (exclusivo `ADMIN`/`SUPER_ADMIN`; `403` a `MODERATOR`/roles menores):
- `openTickets`, `pendingTickets`, `criticalTickets`, `resolvedTickets`, `escalatedCount`.
- `avgFirstResponseMs` y `avgResolutionMs` calculados desde marcas de tiempo reales.
- `byCategory` y `byRole` agregados dinámicamente sin estadísticas ficticias.
