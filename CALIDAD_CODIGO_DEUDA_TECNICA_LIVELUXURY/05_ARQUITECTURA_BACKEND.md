# 05. Arquitectura Backend

- **Separación de dominios:** Los módulos recientes (`auth`, `ledger`, `payments`, `legal`, `compliance`, `trust-safety`, `support-helpdesk`, `controlled-beta`, `data-governance`) separan adecuadamente motor de negocio, controlador HTTP y pruebas unitarias/integración.
- **Autorización y reglas de negocio:** Validaciones críticas (edad 18+, RBAC de 6 roles, enteros en ledger, HMAC webhooks, bloqueo por invitación `PRIVATE_BETA_INVITE_ONLY=true`) aplicadas en backend sin depender del frontend.
- **Punto de mejora (`DEBT-01`):** `apps/api/src/main.ts` (`13,921` líneas) actúa como front-controller único; dividirlo por routers de dominio en una fase posterior mejorará mantenibilidad.
