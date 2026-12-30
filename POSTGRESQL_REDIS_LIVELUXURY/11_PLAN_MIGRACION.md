# 11 — Plan de Migración Controlada de Datos

**Estado:** `BLOQUEADA_EXTERNA` (no migrar producción ni copiar datos privados de usuarios sin autorización).

## Procedimiento Seguro (Datos Sintéticos en Staging)
1. **Origen y Destino:** Exportar únicamente datos sintéticos/catálogo (`token_packages`, `subscription_plans`, cuentas de prueba) mediante `pg_dump --schema-only` / `--data-only` sin PII real.
2. **Validación Previa:** Ejecutar `schema.sql`, `001_roles_indexes_rls.sql` y `002_least_privilege_rls.sql` primero sobre una base de datos temporal.
3. **Verificación Post-Importación:**
   - Comprobar conteo exacto de las **26 tablas**.
   - Validar integridad referencial (`FOREIGN KEY`) y ecuación contable del ledger (`SUM(debit) == SUM(credit)`).
   - Probar aislamiento RLS conectando como `liveluxury_app` (`NOBYPASSRLS`) para los 6 roles.
4. **No Destructividad:** No eliminar ni sobrescribir la base actual de beta ni migrar datos reales sin autorización expresa.
