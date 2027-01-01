# 14. Recuperación Financiera (Prioritario)

- **Integridad verificada en sandbox (`commercial-financial-audit.test.ts` `3/3`, `BusinessContinuityOrchestrationEngine` `5/5`):**
  - Preservación de transacciones posteriores al backup y revocaciones en laboratorio aislado (`BusinessContinuityOrchestrationEngine`).
  - Prevención de doble acreditación/débito y reprocesamiento mediante `idempotencyKey` en `LedgerEngine`, `processedWebhookIds` y `lastEventTimestampMs` en `CommercialPaymentOrchestrator`.
  - Conciliación por suma cero exacta en enteros (`system:faucet` + wallets + `platform:commission === 0`); **prohibido reconstruir saldos mediante estimaciones**.
- **Pendiente externo:** Restauración real sobre PostgreSQL Cloud SQL (`PROD-01`) y conciliación con pasarelas reales (`PROD-02`).
