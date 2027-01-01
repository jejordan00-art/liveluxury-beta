# 13. Control de Acceso a Datos (RBAC, IDOR, BOLA y RLS)

- **Backend HTTP (`auth-http-security.test.ts`, `uat-six-roles.test.ts`):** Bloqueo horizontal y vertical verificado en los 6 roles para dashboard, estudios, administración, soporte, historial legal, transacciones, invitaciones beta y vista `SUPER_ADMIN`.
- **Base de datos (`002_least_privilege_rls.sql`, `database-infra.test.ts`):** Rol `liveluxury_app` con `NOBYPASSRLS`, `FORCE ROW LEVEL SECURITY` y propagación por transacción (`withRlsTransaction`).
- **IA Privacy Firewall (`DataGovernanceEngine`):** Bloquea acceso de agentes IA a documentos de identidad y secretos (`data-governance-engine.test.ts`).
