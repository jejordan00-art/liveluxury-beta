# 06 — Seguridad de Datos Personales y Documentos

- **Sin almacenamiento de fotografías:** La arquitectura delega la captura documental y biométrica al SDK del proveedor (Sumsub/Veriff); `PostgresKycRepository` almacena únicamente hashes HMAC irreversibles (`documentHashHmac`).
- **Cero PII en Logs:** `KycAuditEntry` registra únicamente `correlationId`, `action`, `userId`, `actorId`, `provider`, `status` y `timestamp`, sin números de documento, fotos, direcciones ni biometría.
- **Anti-Suplantación:** `applicantOwner` impide reutilizar un `applicantId` verificado en otra cuenta (`403 APPLICANT_ACCOUNT_MISMATCH`), y `suspendUser` bloquea inmediatamente el acceso aunque exista KYC previo.
