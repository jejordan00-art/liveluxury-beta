# 01 — Plan Maestro de Remediación, Implementación y Preparación para Producción (LiveLuxury)

**Fecha:** 2026-12-30  
**Rama de trabajo:** `feature/production-readiness-implementation` (base `master` @ `e9da6af`)  
**URL de staging:** `https://liveluxury-beta-81435484397.us-east1.run.app/#room`  
**Dictamen vigente:**
- **Beta privada controlada:** APROBADA CON OBSERVACIONES
- **Producción comercial:** NO LISTA PARA PRODUCCIÓN (bloqueadores externos abiertos: `PROD-01`, `PROD-02`, `PROD-03`, PostgreSQL/Redis administrados, SMTP/GCP).

## Fases de Ejecución

1. **Fase 1 — Preparación y Protección:** Rama aislada `feature/production-readiness-implementation` creada desde `e9da6af` sin alterar producción ni activar flags reales (`REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`).
2. **Fase 2 — Bloqueadores Externos (`PROD-01`, `PROD-02`, `PROD-03`):** Documentación técnica, contratos de integración, requisitos de cumplimiento y criterios de aceptación sin credenciales reales.
3. **Fase 3 — Base de Datos y Caché:** PostgreSQL 16 (26 tablas en `packages/database/schema.sql`, `migrations/001_roles_indexes_rls.sql`) y Redis gestionado para sesiones/rate-limiting.
4. **Fase 4 — Capa de Correo Transaccional:** Implementación desacoplada en `apps/api/src/notifications/email-transport.ts` con `NoopSandboxEmailAdapter`, deduplicación por `eventId`, escape HTML y RBAC estricto.
5. **Fase 5 — CI/CD y Seguridad:** Gates automáticos en `.github/workflows/ci-release-pipeline.yml` (Semgrep `p/security-audit` y Trivy `CRITICAL,HIGH`).
6. **Fase 6 — Pruebas y Cobertura:** Refuerzo de pruebas límite en `ledger-controller.test.ts` y corrección de validación de mayoría de edad en `handleGetTransactions` (`403 AGE_VERIFICATION_REQUIRED`), alcanzando **88.37%** en líneas de Auth/Ledger/DB.
7. **Fase 7 — Cierre:** Validación completa (`npm test`, Python AI `unittest`), actualización de `docs/PROJECT_STATE.md` y `docs/DECISIONS.md`.
