# 06 — PostgreSQL 16 y Redis Administrados

**Estado:** `BLOCKED_EXTERNAL` (Esquema y repositorios verificados en pruebas; provisión gestionada en VPC privada pendiente).

## Activos Verificados en Repositorio
- `packages/database/schema.sql`: Esquema relacional de **26 tablas** con integridad referencial.
- `packages/database/migrations/001_roles_indexes_rls.sql`: Migración de roles, índices de rendimiento y políticas RLS reversibles.
- `packages/database/postgres-adapter.ts`, `postgres-ledger-repository.ts`, `postgres-kyc-repository.ts`: Adaptadores y transacciones atómicas verificadas en `packages/database/postgres-repository.test.ts`.

## Requisitos para Producción
1. **Cloud SQL (PostgreSQL 16):** Instancia privada sin IP pública (`VPC Serverless Connector`), backups automáticos diarios, Point-in-Time Recovery (PITR) y TLS obligatorio (`sslmode=require`).
2. **Memorystore (Redis):** Almacenamiento de sesiones revocadas, contadores de rate-limiting distribuido y locks de idempotencia entre múltiples réplicas de Cloud Run.
3. **Eliminación de Fallback en Memoria en Producción:** Asegurar que en `NODE_ENV=production` la ausencia de `DATABASE_URL` o `REDIS_URL` aborte el arranque (fail-closed) en lugar de degradar a memoria local.
