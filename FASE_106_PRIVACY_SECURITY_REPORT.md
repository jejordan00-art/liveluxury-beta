# FASE 106 — Privacidad, Bóveda Documental y Minimización Biométrica

- **Bóveda Privada:** Los documentos privados no tienen URL pública (`attemptDirectPrivateDocumentAccess` retorna `HTTP 403`).
- **Separación Pública/Privada:** El panel administrativo enmascara referencias (`[MASKED_AES256]`) y jamás publica identidad legal en perfiles públicos.
- **Consentimiento Versionado:** `recordConsentVersion` registra versión y revocación inmediata (`REVOKED`), sin que estudios o administradores puedan omitir consentimiento ni edad 18+.
