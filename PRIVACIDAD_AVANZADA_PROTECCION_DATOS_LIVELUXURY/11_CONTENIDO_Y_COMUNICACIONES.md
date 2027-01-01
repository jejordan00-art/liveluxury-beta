# 11. Protección de Mensajes y Contenido Privado

- **Aislamiento verificado:**
  - `/api/v1/communication/inbox`, `/messages` y `/ws/chat-ops` exigen sesión autenticada bajo `strictAuth` (`401` anónimo).
  - `SupportOperationsHub`: notas internas ocultas al usuario (`[]`) y adjuntos protegidos contra terceros/estudios ajenos (`403`).
  - `OperationalSafetyService`: denuncias privadas aisladas (`403 FORBIDDEN_FOREIGN_REPORT`).
  - `CreatorContentProtectionEngine`: URLs firmadas HMAC temporales (`verifySignedUrl`) y marcas de agua forenses con ID seudónimo sin PII.
- **Transparencia arquitectónica:** La plataforma **NO implementa cifrado de extremo a extremo (E2EE)** en chat/soporte/moderación, ya que la moderación HITL y las auditorías administrativas requieren inspección autorizada bajo RBAC y registro inmutable.
