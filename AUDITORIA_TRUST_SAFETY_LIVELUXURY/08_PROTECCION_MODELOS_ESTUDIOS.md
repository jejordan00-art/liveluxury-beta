# 08 — Protección de Modelos y Estudios

- **Modelos (`MODEL`):** Control de privacidad VIP, geobloqueo por ciudad/departamento (`PostgresKycRepository.isViewerGeoblocked`), bloqueos de usuarios (`applyUserRestriction`) y supresión de datos legales en perfiles públicos.
- **Estudios (`STUDIO`):** Aislamiento multi-tenant estricto (`002_least_privilege_rls.sql` y `LiveKitSfuService` / `StreamingEngine`), impidiendo consultar modelos o datos de otros estudios.
