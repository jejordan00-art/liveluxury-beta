# 14. Matriz de Jurisdicciones (Análisis Preliminar)

> **Advertencia:** Ninguna jurisdicción puede declararse cubierta sin definir los mercados comerciales de lanzamiento y contar con dictamen jurídico formal.

| Dominio regulatorio | Requisito técnico | Requisito documental | Requisito contractual | Estado / Validación jurídica |
| --- | --- | --- | --- | --- |
| Protección de datos (ej. Colombia Ley 1581 / UE GDPR / EE. UU. estatal) | DSR, consentimiento, cifrado, RBAC/RLS | Política de privacidad final, aviso `localStorage`, DPO | DPAs con Sumsub, CCBill/Segpay, GCP, SMTP | `NEEDS_LEGAL_REVIEW` |
| Verificación de edad y contenido adulto (ej. 18 U.S.C. § 2257 / leyes locales) | Barrera 18+, `session.isAgeVerified`, KYC Sumsub/Veriff | Aviso 18+, registros de consentimiento | Contrato activo con Sumsub/Veriff | `BLOCKED` / `NEEDS_LEGAL_REVIEW` |
| Derechos de imagen y propiedad intelectual (DMCA / autor) | `SHA-256`, `pHash`, marcas forenses, HITL | Política DMCA y designación de agente | Contratos con modelos y estudios | `NEEDS_LEGAL_REVIEW` |
| Pagos, consumidor, impuestos y prevención de fraude | Enteros USD, HMAC webhooks, no tarjeta cruda | Términos de suscripción, reembolso y cancelación | Underwriting y merchant accounts CCBill/Segpay | `BLOCKED` / `NEEDS_LEGAL_REVIEW` |
| Conservación de registros | `TombstoneMarker`, `audit_logs` inmutables | Tabla formal de retención por tipo de dato | Cláusulas de retención con proveedores | `NEEDS_LEGAL_REVIEW` |
