# 18. Riesgos Pendientes y Dictamen Final

- **Clasificación oficial:** **`PRIVACY_CONDITIONAL`**
- **Riesgos pendientes que impiden declarar `PRIVACY_SECURE`:**
  1. `PROD-01` (`CRITICAL` / `BLOCKED`): Falta validación en vivo de cifrado KMS, TLS Cloud SQL/Memorystore y GCP Secret Manager.
  2. `PROD-03` (`HIGH` / `BLOCKED`): Falta integración productiva con Sumsub/Veriff y SMTP cifrado/SPF/DKIM/DMARC.
  3. `COMP-01..04` (`CRITICAL` / `BLOCKED`): Falta entidad legal, DPO y aprobación jurídica de textos y plazos de retención/eliminación.
  4. Ausencia de E2EE en chat/soporte (documentado transparentemente por requisitos de moderación HITL y auditoría).
