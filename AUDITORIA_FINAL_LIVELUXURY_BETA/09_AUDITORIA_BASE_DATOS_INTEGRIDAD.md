# 09 — Auditoría de Base de Datos, Persistencia e Integridad

**Estado:** Código y Esquema `PASS` | Persistencia Viva en Staging/Producción `BLOCKED` (`DR_NOT_READY`)

## 1. Activos Verificados (`packages/database/`)

- `schema.sql`: `26` tablas definidas.
- `001_roles_indexes_rls.sql` (+ `.down.sql`): alineación de `users_role_check` con los 6 roles, `5` índices y RLS base en `wallets` y `studio_model_relationships`.
- `002_least_privilege_rls.sql` (+ rollback): rol `liveluxury_app` con `NOBYPASSRLS` y `FORCE ROW LEVEL SECURITY`.
- `db-config.ts`, `postgres-adapter.ts` (`withRlsTransaction`, modo `strict` fail-closed en producción) y `redis-adapter.ts` validados en `database-infra.test.ts` (`4/4`) y `postgres-repository.test.ts`.
- Motores DR/BCP (`BusinessContinuityOrchestrationEngine` `AES-256-GCM`, `DisasterRecoveryEngine` `SHA-256`, `TombstoneMarker`) validados (`44/44` pruebas de DR/BCP/DB en laboratorio).

## 2. Brecha Crítica (`BLOCKED`)

- El servidor en ejecución local/sandbox opera actualmente con persistencia en **memoria** (sin instancia Cloud SQL PostgreSQL 16 ni Redis 7 conectadas).
- Cualquier reinicio del proceso o despliegue de contenedor pierde el estado de usuarios, billeteras sandbox, invitaciones y tickets hasta conectar `PROD-01` y probar `pg_dump` / `pg_restore` real.
