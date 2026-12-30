# 04 — Migraciones de Esquema y Políticas RLS (PostgreSQL 16)

## Inventario de Migraciones en Repositorio
1. `packages/database/schema.sql`: Crea las **26 tablas** base con llaves primarias, foráneas y restricciones.
2. `packages/database/migrations/001_roles_indexes_rls.sql` (+ `.down.sql`):
   - Alinea `users_role_check` para soportar los 6 roles (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`) + `MONITOR` y `ANONYMOUS`.
   - Añade 5 índices (`idx_settlements_studio_id`, `idx_settlements_model_user_id`, `idx_user_subscriptions_viewer`, `idx_infractions_target`, `idx_media_assets_owner`).
   - Habilita RLS en `wallets` y `studio_model_relationships`.
3. `packages/database/migrations/002_least_privilege_rls.sql` (+ `.down.sql`, **creada en esta fase**):
   - Crea el rol no privilegiado `liveluxury_app` (`NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS`).
   - Revoca `DELETE` sobre `ledger_transactions` y `audit_logs`.
   - Aplica `FORCE ROW LEVEL SECURITY` y cláusulas `WITH CHECK` en `wallets` y `studio_model_relationships`.
   - Habilita y fuerza RLS en `ledger_transactions` y `verifications` por `app.current_user_id`, `app.current_studio_id` y `app.current_role`.

## Orden de Ejecución Segura (Primero DB temporal, luego Staging)
```bash
psql "$TEMP_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f packages/database/schema.sql
psql "$TEMP_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f packages/database/migrations/001_roles_indexes_rls.sql
psql "$TEMP_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f packages/database/migrations/002_least_privilege_rls.sql
```
- **Reversibilidad:** Todas las migraciones tienen archivo `.down.sql` sin `DROP TABLE` ni pérdida de registros (verificado en `packages/database/database-infra.test.ts`).
