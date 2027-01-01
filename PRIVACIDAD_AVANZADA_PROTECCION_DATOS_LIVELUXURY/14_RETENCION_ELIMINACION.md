# 14. Retención y Eliminación Segura

- **Implementado en código (`DataGovernanceEngine`):** Solicitudes DSR (`ACCESS`, `RECTIFICATION`, `ERASURE`, `PORTABILITY`, `CONSENT_REVOCATION`), estados auditables y `TombstoneMarker` (`tombstoneToken`, `deletedAt`, `retentionExpiresAt`) para distinguir eliminación lógica frente a copias inmutables.
- **Pendiente jurídico (`COMP-04` -> `NEEDS_LEGAL_REVIEW`):** Faltan plazos legales aprobados por categoría de dato (especialmente conservación fiscal/financiera y evidencias de moderación/2257) antes de automatizar borrados físicos en Cloud SQL/GCS.
