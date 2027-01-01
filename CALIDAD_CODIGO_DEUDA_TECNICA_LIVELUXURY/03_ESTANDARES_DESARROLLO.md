# 03. Estándares de Desarrollo y Herramientas de Calidad

- **Tipado y ejecución:** TypeScript nativo con Node.js `--experimental-strip-types` y `tsconfig.json` presente (`True`).
- **Herramientas verificadas localmente:**
  - `eslint`: **`NOT_AVAILABLE`** (no instalado globalmente ni en `package.json`).
  - `prettier`: **`NOT_AVAILABLE`** (no instalado globalmente ni en `package.json`).
  - `tsc`: **`NOT_AVAILABLE`** en PATH global.
  - `npm test` y `unittest`: **Disponibles y ejecutados (`PASS`)**.
- **Convenciones observadas:** Nombres consistentes por dominio (`*-engine.ts`, `*-controller.ts`, `*.test.ts`), uso extensivo de interfaces tipadas y docstrings por módulo.
