# 09 — Matriz de Cumplimiento Legal (Para Revisión de Abogados)

> **Advertencia:** La implementación técnica en sandbox **no equivale** a cumplimiento legal certificado. Los siguientes puntos requieren dictamen formal de asesoría legal especializada en cada jurisdicción objetivo.

| Requisito / Área | Tipo | Alcance Técnico Implementado | Revisión Legal Requerida |
|---|---|---|---|
| Mayoría de edad 18+ | Obligación legal | Bloqueo `ageVerified18Plus` obligatorio en `KycOrchestrator` y `LedgerController` | Validar edad mínima local (18 vs 21 según país/estado) y normas de verificación vigentes |
| 18 U.S.C. §2257 (si aplica EE.UU.) | Obligación legal | Custodia en bóveda del proveedor KYC + hash HMAC interno + `ContentRightsManager` | Determinar aplicabilidad exacta, custodio de registros y retención legal |
| Datos personales (Ley 1581 CO / GDPR) | Obligación legal | Sin fotos en DB, hashes HMAC, DSR / Tombstone en `DataGovernanceEngine` | Aprobación de política de privacidad, transferencia internacional y DPA con Sumsub/Veriff |
| KYB Estudios / UBO / AML | Requisito contractual (Pasarela + KYC) | Sujeto `STUDIO_KYB` en `SumsubVeriffAdapter` | Validar umbrales AML y requisitos del adquirente high-risk |
| No auto-aprobación / auditoría | Política interna LiveLuxury | Bloqueo `403` a frontend/estudio/moderador + `auditLog` con `correlationId` | Definir retención de bitácoras y acceso de `SUPER_ADMIN` |
