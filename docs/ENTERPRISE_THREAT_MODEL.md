# Modelo de Amenazas Empresarial (STRIDE + Plataforma Adulta 18+)

| Categoría | Amenaza Principal | Control Técnico Implementado | Estado |
| :--- | :--- | :--- | :--- |
| **Spoofing** | Robo de cuenta (ATO) y falsificación de webhooks | Correlación 3+ fallos + sesión anómala; HMAC webhooks | Verificado en Staging |
| **Tampering** | Alteración de logs o saldo financiero | Logs inmutables con auto-redacción; bloqueo IA en ledger | Verificado en Staging |
| **Repudiation** | Acciones administrativas sin rastro | Timeline con actorId, UTC y sellado SHA-256 | Verificado en Staging |
| **Information Disclosure** | Fuga de stream keys, secretos o media privada | Hash SHA-256 de stream keys; enmascaramiento de secretos; ACL privada | Verificado en Staging |
| **Denial of Service** | Abuso de ingesta, uploads masivos o rate-limit | Límite de 1 MB JSON, 25 MB upload, rate-limiting 120 req/min | Verificado en Staging |
| **Elevation of Privilege** | Prompt injection a IA para otorgar admin/quitar MFA | Guardrail HITL inmutable (`canGrantAdmin: false`, `canDisableMfa: false`) | Verificado en Staging |
