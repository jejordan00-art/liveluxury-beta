# 02. Inventario de Datos Sensibles

| Categoría | Datos | Ubicación | Clasificación | Protección principal |
| --- | --- | --- | --- | --- |
| **Identidad** | Correo, rol, país, edad 18+, hashes KYC (`verifications`), estado KYC | `users`, `verifications`, `KycOrchestrator` | `CONFIDENTIAL` / `RESTRICTED` | Hashes HMAC irreversibles; sin fotos de DNI almacenadas localmente |
| **Financiera** | Wallet, tokens, ledger, comisiones, suscripciones, liquidaciones USD | `wallets`, `ledger_transactions`, `settlements` | `RESTRICTED` | Enteros exactos, RBAC/BOLA (`403`), RLS `NOBYPASSRLS`, sin tarjetas crudas |
| **Seguridad** | Contraseñas (`scrypt`), cookies `platform_session`, tokens, llaves API | `AuthService`, `password.ts`, Secret Manager/env | `RESTRICTED` | `scrypt` + salt 16B + `timingSafeEqual`, `HttpOnly`, sin fallback en prod |
| **Contenido y Comunicación** | Chat, tickets, adjuntos soporte, denuncias, evidencias, multimedia | `SupportOperationsHub`, `OperationalSafetyService`, `CreatorContentProtectionEngine` | `CONFIDENTIAL` / `RESTRICTED` | Aislamiento por propietario/estudio (`403`), notas internas ocultas, URLs firmadas HMAC |
