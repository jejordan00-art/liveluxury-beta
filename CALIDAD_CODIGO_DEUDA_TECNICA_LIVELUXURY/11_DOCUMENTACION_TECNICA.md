# 11. Documentación Técnica

- **Comandos reales verificados:**
  - `npm test` (`node --experimental-strip-types --test src/core/*.test.ts apps/**/*.test.ts packages/**/*.test.ts`)
  - `apps\ai-service\.venv\Scripts\python.exe -m unittest apps\ai-service\tests\test_api.py -v`
  - `node --experimental-strip-types apps/api/src/main.ts`
- **Documentación viva:** `docs/PROJECT_STATE.md`, `docs/DECISIONS.md` y `CONSOLIDACION_MAESTRA_LIVELUXURY/` reflejan con precisión las banderas activas (`ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`) y los bloqueos externos.
