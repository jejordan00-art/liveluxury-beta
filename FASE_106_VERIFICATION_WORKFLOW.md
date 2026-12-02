# FASE 106 — Flujo de Verificación, Documentos y Apelaciones

- **Máquina de 10 Estados:** `NOT_STARTED -> IN_PROGRESS -> PENDING_PROVIDER -> PENDING_REVIEW -> NEEDS_CORRECTION -> VERIFIED / REJECTED / EXPIRED / REVOKED / SUSPENDED`.
- **Sin Auto-Aprobación:** Subir un documento ficticio (`uploadDocumentForReview`) guarda referencia privada (`VAULT-AES256-*`) y deja el caso en `PENDING_REVIEW`; jamás marca `VERIFIED` automáticamente.
- **Webhooks HMAC Idempotentes:** `processIdentityWebhook` rechaza firmas inválidas (`403`) y deduplica eventos repetidos.
- **Afiliaciones y Apelaciones:** `proposeAffiliation` + `respondAffiliation` exigen aceptación del modelo titular (`403` si otro intenta aceptar); `submitAppeal` canaliza apelaciones a revisión independiente.
