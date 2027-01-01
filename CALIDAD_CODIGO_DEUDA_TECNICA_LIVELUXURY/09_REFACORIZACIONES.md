# 09. Refactorizaciones Controladas

- **Decisión técnica:** Durante PROMPT 37 **no se ejecutaron refactorizaciones masivas** sobre `apps/api/src/main.ts` (`13,921` líneas) ni `platform_showcase.html` (`51,838` líneas) para no introducir regresiones en la versión candidata `RC-145-BETA-SANDBOX-1`.
- **Correcciones puntuales previas consolidadas en la rama:** `UAT-BUG-01` (`url.searchParams` en `main.ts:629`), `BETA-INV-01` (RBAC e invitaciones en `controlled-beta-engine.ts` y `main.ts`), `A11Y-01/02/03` y `COMP-05` en `platform_showcase.html`/`index.html`.
