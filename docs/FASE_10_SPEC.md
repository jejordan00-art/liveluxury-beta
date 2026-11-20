# Especificación FASE 10.A — Edad, Identidad (KYC) y Consentimiento Backend

## 1. Política de Proveedor KYC y Bloqueo Explícito
- **Modos de operación**:
  - `UNCONFIGURED` (por defecto en ausencia de contrato comercial/técnico): Aplica bloqueo explícito (`BLOCKED_NO_PROVIDER` / `PROVIDER_NOT_CONFIGURED`) impidiendo aprobaciones falsas o simuladas de identidad real.
  - `SANDBOX_MANUAL`: Exclusivo para pruebas controladas y demostración con revisión humana explícita ejecutada por un usuario con rol `ADMIN`.
- **Minimización de datos y privacidad**:
  - Prohibido almacenar imágenes crudas de documentos de identidad o biometría en el servicio base.
  - Se conserva únicamente la huella criptográfica `SHA-256` del identificador de documento y país emisor (`documentHashSha256`), país emisor, edad calculada verificada y marca temporal.

## 2. Verificación de Edad y Región en Servidor
- **Mayoría de edad ($\ge 18$ años)**: Cálculo exacto en servidor a partir de la fecha de nacimiento ISO conforme a la Ley 679 de 2001 y Ley 1336 de 2009 de Colombia. Rechaza fechas inválidas/futuras (`INVALID_BIRTHDATE`) y menores de edad (`UNDERAGE`).
- **Control geográfico estricto**: `CO` (Colombia) es el único mercado habilitado por defecto (`approvedCountries = ['CO']`). Cualquier otro país recibe bloqueo explícito (`COUNTRY_BLOCKED`).

## 3. Consentimiento Informado y Co-participantes en Cámara
- Todo participante presente en cámara (creador titular y cualquier co-participante/invitado) debe contar con mayoría de edad verificada, KYC `APPROVED` y consentimiento informado vigente (`ACTIVE`).
- La revocación del consentimiento (`REVOKED`) invalida de forma inmediata la autorización de emisión (`CREATOR_CONSENT_MISSING_OR_REVOKED` / `COPARTICIPANT_NON_COMPLIANT`).

## 4. Criterios de Aceptación de FASE 10.A
- [x] Contratos TypeScript definidos en [apps/api/src/compliance/types.ts](file:///d:/proyectos/webcams/apps/api/src/compliance/types.ts).
- [x] Motor de cumplimiento `ComplianceEngine` implementado en [apps/api/src/compliance/compliance-engine.ts](file:///d:/proyectos/webcams/apps/api/src/compliance/compliance-engine.ts).
- [x] Suite de pruebas automatizadas en [apps/api/src/compliance/compliance-engine.test.ts](file:///d:/proyectos/webcams/apps/api/src/compliance/compliance-engine.test.ts).
