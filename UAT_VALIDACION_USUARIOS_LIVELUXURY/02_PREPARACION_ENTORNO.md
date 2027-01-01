# 02. Preparación del Entorno UAT

- **Rama Git:** `feat/cleanup-privacy-legal-rbac` (sin merge ni push a `master`).
- **Servidor HTTP local UAT:** `apps/api/src/main.ts` (`http://127.0.0.1:8084` para navegador real y `bootstrap(0)` en `apps/api/src/uat/uat-six-roles.test.ts`).
- **Paridad UI verificada:** `index.html === platform_showcase.html` (`True`).
- **Restricciones respetadas:** Sin cuentas reales, sin documentos personales reales, sin cobros/retiros reales ni transmisiones públicas.
