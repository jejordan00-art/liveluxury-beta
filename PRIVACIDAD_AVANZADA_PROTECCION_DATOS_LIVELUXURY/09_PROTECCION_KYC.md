# 09. Protección de Documentos KYC

- **Minimización:** `KycOrchestrator` (`SumsubKycAdapter` / `Veriff`) gestiona sesiones con proveedores externos y conserva estado canónico (`NOT_STARTED` .. `VERIFIED`, `REJECTED`) y hashes HMAC en `verifications`, evitando almacenar fotografías locales de DNI.
- **Integridad y RBAC:** Webhooks verificados con `HMAC-SHA256` (`timingSafeEqual`), deduplicación de eventos y revisión manual restringida a `ADMIN`/`SUPER_ADMIN` (`403` a otros roles).
- **Estado productivo:** **`BLOCKED`** (`PROD-03`: sin contrato ni llaves reales Sumsub/Veriff).
