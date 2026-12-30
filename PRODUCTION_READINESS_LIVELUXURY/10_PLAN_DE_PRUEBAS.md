# 10 — Plan de Pruebas, Cobertura y Evidencia Verificada

**Última ejecución:** 2026-12-30 en rama `feature/production-readiness-implementation`.

## Pruebas Focalizadas y Cobertura Medida (Auth / Ledger / DB / Email)
- **Email Transaccional (`apps/api/src/notifications/email-transport.test.ts`):** `2/2` aprobadas (`pass 2, fail 0`).
- **Suite Auth/Ledger/DB (`auth-controller.test.ts`, `auth-engine.test.ts`, `ledger-controller.test.ts`, `ledger-engine.test.ts`, `postgres-repository.test.ts`):**
  - Resultado: **34/34 aprobadas** (`pass 34, fail 0, skipped 0`).
  - Cobertura medida con `node --experimental-strip-types --test --experimental-test-coverage`:
    - **Líneas (`all files` Auth/Ledger/DB):** **88.37%** (meta `>= 85%` cumplida; subió desde `78.11%`).
    - **Ramas (`branch %`):** **84.53%**
    - **Funciones (`funcs %`):** **85.71%**
    - Destacados: `auth-controller.ts` `100.00%`, `ledger-controller.ts` `96.64%`, `postgres-ledger-repository.ts` `94.81%`, `postgres-kyc-repository.ts` `94.29%`.
- **Regresión Completa (`npm test` + Python AI `unittest`):**
  - `npm test`: **1855/1855 aprobadas** en **148 suites** (`0` fallos, `0` omitidas, `29.88s`).
  - Python AI (`apps/ai-service/tests/test_api.py`): **5/5 aprobadas** (`0.584s`).
  - Flags verificados sin activar dinero ni emisión comercial real (`REAL_PAYMENTS_ENABLED=false`, `PAYMENT_MODE=sandbox`, `BROADCAST_ENABLED=false`).
