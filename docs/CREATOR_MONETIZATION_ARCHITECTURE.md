# Arquitectura del Centro de Inteligencia de Monetización 47.0

- Motor: `apps/api/src/creator-monetization/creator-monetization-engine.ts` (`CreatorMonetizationEngine`).
- 7 endpoints REST montados bajo `/api/v1/creator-monetization/*` en `apps/api/src/main.ts`.
- Separación estricta entre lectura del ledger USD, gastos voluntarios locales (`ledgerMutated: false`), simuladores hipotéticos (`realPriceMutated: false`) y asesoría IA HITL (Nivel 1–4).
