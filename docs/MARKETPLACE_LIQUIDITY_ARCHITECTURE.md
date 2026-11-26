# Arquitectura Canónica de Liquidez de Marketplace 63.0 (Oferta Real de Creadores vs Demanda Legítima, No Financiera)

- **Fase:** 82 — AI Platform Marketplace Liquidity, Creator Availability & Ethical Discovery Optimization Center 63.0
- **Definición de Liquidez:** Capacidad de conectar oferta real de creadores verificados con demanda legítima de espectadores adultos autorizados (**no** liquidez bancaria ni financiera).
- **Motor Canónico:** `MarketplaceLiquidityEngine` (`apps/api/src/marketplace-liquidity/marketplace-liquidity-engine.ts`)
- **Commit Base:** `179b21e`
- **Rutas API:** `/api/v1/marketplace-liquidity/*`
- **Interfaz UI:** `#view-marketplace-liquidity` (Atajo `Alt+0`)

## Reglas Inquebrantables Verificadas
- `offlineModelsShownAsLive = false` y `scheduledShownAsLiveConfirmed = false` — Solo aparece `LIVE_CONFIRMED` con sesión autorizada, ingesta activa y heartbeat vigente.
- `mandatoryStreamingEnforced = false` y `creatorPenalizedForRestOrCancel = false` — Autonomía total del creador para programar, descansar o cancelar.
- `aiModifiesSchedulesWithoutPermission = false` — El asesor IA recomienda opciones voluntarias sin tocar calendarios y bloquea con `403` solicitudes de disponibilidad o espectadores falsos.
- `sponsoredHiddenAsOrganic = false` — Toda promoción autorizada lleva etiqueta explícita `PATROCINADO_IDENTIFICADO`.
