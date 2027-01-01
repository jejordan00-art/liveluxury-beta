# 13. Plan de Mantenibilidad (Post-RC)

1. **Corto plazo (sin riesgo):** Añadir `tsc --noEmit`, ESLint y `pip-audit`/lockfile Python en `.github/workflows/ci-release-pipeline.yml`.
2. **Mediano plazo (tras cierre de beta):** Extraer grupos de rutas de `apps/api/src/main.ts` hacia controladores por dominio conservando los contratos HTTP y las `1882` pruebas existentes.
3. **Largo plazo:** Migrar progresivamente las vistas de `platform_showcase.html` a módulos compilados en `apps/web/` manteniendo la paridad de seguridad y accesibilidad.
