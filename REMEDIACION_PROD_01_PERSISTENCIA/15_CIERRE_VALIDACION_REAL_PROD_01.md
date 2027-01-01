# 15 — Cierre de Validación Real PROD-01 (PROMPT 42)

**Fecha:** 2027-01-01  
**Rama:** `feat/cleanup-privacy-legal-rbac` (base `3a66907`; `master` en `cea3762`)  
**Estado de `PROD-01`:** **`PARTIALLY RESOLVED — STAGING VALIDATION BLOCKED`**

## 1. Inspección Inicial e Incompatibilidades Corregidas

1. **Incompatibilidad real detectada y corregida en `003_operational_persistence_tables.sql`:** `schema.sql` define `users.id` y `studios.id` como `VARCHAR(64)`, mientras `003` declaraba `UUID` en las columnas `id` y claves foráneas (`user_id`, `studio_id`, `requester_user_id`, etc.), lo cual habría fallado en PostgreSQL 16 real. Se corrigieron todas las PKs/FKs de `003` a `VARCHAR(64)`.
2. **Incompatibilidad real detectada y corregida en `docker-compose.yml`:** `POSTGRES_USER` usaba `liveluxury_app` (convirtiéndolo en superusuario y neutralizando el rol `NOBYPASSRLS` creado en `002_least_privilege_rls.sql`). Se cambió el usuario bootstrap a `${POSTGRES_ADMIN_USER:-postgres}` para que `liveluxury_app` conserve privilegios mínimos.

## 2. Matriz de Validación Real (PROMPT 42)

| Sección | Validación | Resultado | Evidencia Real / Motivo |
| :--- | :--- | :--- | :--- |
| **1. Inspección** | Rama, commit, SQL `001`/`002`/`003`, `docker-compose.yml` | **`PASS`** | Incompatibilidades reales corregidas en `003` y `docker-compose.yml` |
| **2. Entorno Docker / Staging** | `docker`, `psql`, `pg_dump`, `pg_restore`, `redis-cli`, `redis-server`, `gcloud`, puertos `5432`/`6379` | **`BLOCKED`** | Todos los binarios `False`; `DATABASE_URL` y `REDIS_URL` no definidos; TCP `5432`/`6379` `False` |
| **3. PostgreSQL 16 Real** | Versión real, conexión real, ejecución SQL en vivo, reinicio de contenedor | **`BLOCKED`** | Sin servidor PostgreSQL 16 ni driver `pg` vivo en el host (no se usan mocks como PASS) |
| **4. Redis 7 Real** | Versión real, conexión real, TTL/expiración/revocación en vivo | **`BLOCKED`** | Sin servidor Redis 7 vivo en el host; lógica `failClosedAuth` validada en adaptador |
| **5. Servicios de Negocio** | Flujo real servicio -> PostgreSQL vivo (sin memoria) | **`FAIL` / `BLOCKED`** | `auth-service.ts`, `ledger-engine.ts`, `support-operations-hub.ts`, `operational-safety-service.ts`, `controlled-beta-engine.ts` y `legal-acceptance.ts` aún operan en `Map`/`Set`/Arrays; `DomainPersistenceRepository` está desacoplado pero sin PG16 vivo |
| **6. Reinicio Real** | Reinicio de proceso/contenedor contra PG16 real | **`BLOCKED`** | Solo validado reinicio simulado de proceso en almacenamiento atómico local (`16/16`) |
| **7. Backup y Restauración** | `scripts/pg-backup-restore.sh` (`pg_dump`, SHA-256, `pg_restore`) | **`BLOCKED`** | `pg_dump` y `pg_restore` ausentes (`False`) |
| **8. Regresión Completa** | Node.js (`npm test`), Python AI, paridad HTML | **`PASS`** | `1887/1887` (`158` suites), `5/5` Python AI, paridad `True` |
| **9. Seguridad** | Banderas `render.yaml`, secretos fuera de Git, privilegios mínimos `002`, Redis interno | **`PASS`** | `ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false` |

## 3. Criterio de Cierre

Conforme a la regla de cierre, **`PROD-01` NO se declara `RESOLVED`** ni se avanza a `PROD-03`. El resultado oficial permanece **`PARTIALLY RESOLVED — STAGING VALIDATION BLOCKED`**.
