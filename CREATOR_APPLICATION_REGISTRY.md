# Registro de Solicitudes con Referencia Seudónima (Cero Documentos de Identidad en Tablas de Marketing)

- **Fase:** 80 — AI Platform Creator Acquisition, Verified Onboarding & Sustainable Marketplace Growth Center 61.0
- **Motor:** `CreatorAcquisitionMarketplaceEngine` (`apps/api/src/creator-acquisition/creator-acquisition-engine.ts`)
- **Commit Base:** `2cafb7b`
- **Rutas API:** `/api/v1/creator-acquisition/*`
- **Interfaz UI:** `#view-creator-acquisition` (Atajo `Alt+8`)

## Reglas Éticas y Técnicas Verificadas
- `fakeModelsOrFollowersGenerated = false` — Cero cuentas falsas, seguidores artificiales o bots.
- `syntheticCountedAsProductionGrowth = false` — Las pruebas de laboratorio se contabilizan aparte (`productionVerifiedApplications: 0`).
- `paidCampaignsAutoActivated = false` — Campañas pagadas sin firma humana retornan `403 PAID_CAMPAIGN_REQUIRES_HUMAN_APPROVAL`.
- `studiosHaveAbsoluteControlOverCreatorAccount = false` — Invitaciones requieren aceptación individual y permiten desvinculación libre.
- **HITL 403:** Solicitudes a la IA para crear modelos/seguidores/espectadores falsos o enviar spam retornan `HTTP 403`.
