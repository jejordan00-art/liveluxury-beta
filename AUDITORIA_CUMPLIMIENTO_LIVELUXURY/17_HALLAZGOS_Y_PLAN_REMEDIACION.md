# 17. Hallazgos y Plan de Remediación

| ID | Severidad | Hallazgo | Estado | Acción requerida |
| --- | --- | --- | --- | --- |
| `COMP-01` | CRITICAL | Entidad legal, domicilio, representante legal, correo de privacidad y DPO sin definir | `BLOCKED` | Constituir/definir entidad legal y completar `LEGAL_DOC_CONTENT` tras aprobación jurídica |
| `COMP-02` | CRITICAL | Textos legales (`PRIVACY_POLICY`, `TERMS_AND_CONDITIONS`, `COMMUNITY_GUIDELINES` `1.0.0-beta`) son borradores sin revisión jurídica formal | `NEEDS_LEGAL_REVIEW` | Revisión y aprobación por asesoría legal especializada en entretenimiento adulto y privacidad |
| `COMP-03` | CRITICAL | Proveedores KYC (Sumsub/Veriff), pagos (CCBill/Segpay), infraestructura Cloud SQL/Redis y SMTP productivo no activados (`PROD-01..03`) | `BLOCKED` | Contratación, underwriting comercial, Secret Manager y validación en vivo |
| `COMP-04` | HIGH | Sin tabla jurídica aprobada de retención/eliminación ni protocolo formal de notificación de brechas | `NEEDS_LEGAL_REVIEW` | Definir plazos legales por jurisdicción antes de activar purgas automáticas |
| `COMP-05` | MEDIUM | Aviso de privacidad no detalla explícitamente las claves funcionales de `localStorage` (`liveluxury_age_verified`, etc.) | `NEEDS_LEGAL_REVIEW` | Incluir inventario de `localStorage` funcional en la versión jurídica final |
