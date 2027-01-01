# 05. Derechos de los Usuarios (Acceso, Rectificación, Eliminación, Portabilidad)

## Mecanismos Técnicos Verificados
- **Motor DSR:** `apps/api/src/data-governance/data-governance-engine.ts` implementa `DsrRequestType` (`ACCESS`, `RECTIFICATION`, `ERASURE`, `PORTABILITY`, `CONSENT_REVOCATION`), estados (`SUBMITTED`, `IDENTITY_VERIFIED`, `IN_REVIEW`, `EXECUTED`, `REJECTED_LEGAL_EXCEPTION`), `submitDataSubjectRequest` y `processDsrRequest`, además de generación de `TombstoneMarker` en borrados (`ERASURE`) para preservar integridad de copias inmutables.
- **Endpoints:** Conectados en `apps/api/src/main.ts` (líneas 6001–6029).
- **Reclamaciones y soporte:** `SupportOperationsHub` (`apps/api/src/support-helpdesk/support-operations-hub.ts`) gestiona tickets con trazabilidad, aislamiento por usuario/estudio y ocultamiento de notas internas (`[]`).

## Limitaciones y Brechas
- Las solicitudes DSR dependen de revisión operativa y no existe aún una política jurídica aprobada sobre excepciones de conservación (registros financieros/antifraude/moderación) ni automatización completa de eliminación en Cloud SQL/Object Storage productivo (actualmente en sandbox/memoria).
- **Estado:** `PASS` en flujo técnico DSR sandbox; `NEEDS_LEGAL_REVIEW` y `BLOCKED` para ejecución productiva sobre Cloud SQL.
