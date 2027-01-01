# 03. Política de Clasificación de Información

Alineada con `DataGovernanceEngine` (`apps/api/src/data-governance/data-governance-engine.ts`):

| Nivel | Alcance | Controles obligatorios |
| --- | --- | --- |
| `PUBLIC` | Catálogo público, perfiles artísticos sanitizados (`sanitizeCreatorProfileForPublic`), landing 18+ | Sin identidad legal ni datos privados |
| `INTERNAL` | Configuraciones operativas no sensibles, métricas agregadas internas | Autenticación requerida; sin exposición pública |
| `CONFIDENTIAL` | Correos, preferencias, tickets de soporte, historial legal, chat | RBAC/IDOR estricto (`403`), TLS en tránsito |
| `RESTRICTED` | Contraseñas (`scrypt`), secretos, hashes KYC, datos financieros, evidencias | `scrypt`/`AES-256-GCM`/HMAC, `NOBYPASSRLS`, auditoría inmutable, redacción de logs |
