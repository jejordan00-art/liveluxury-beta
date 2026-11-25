# Seguridad de Acceso a Medios Privados (Escenarios 6 y 7)

- Aislamiento multi-tenant entre estudios (`CROSS_STUDIO_MEDIA_DENIED`) integrado con `StudioAutomationEngine` (Fase 56).
- URLs firmadas HMAC-SHA256 con TTL, verificación de usuario (`URL_USER_MISMATCH`), expiración (`URL_EXPIRED`) y revocación instantánea (`URL_REVOKED`).
