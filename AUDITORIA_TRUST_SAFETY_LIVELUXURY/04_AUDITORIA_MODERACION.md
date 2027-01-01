# 04 — Auditoría de Moderación de Contenido

- **Flujo completo:** Recepción -> Clasificación/Priorización (`TrustSafetyEngine`) -> Revisión (`MODERATOR`/`ADMIN`/`SUPER_ADMIN`) -> Decisión proporcional -> Registro de auditoría -> Apelación (`InfractionsAppealsEngine`).
- **Separación de privilegios:** `MODERATOR` recibe `403` en funciones financieras (`handleFaucet`, `reconcileAll`, `handleReversal`) y en `getAuditLog()` administrativo global.
