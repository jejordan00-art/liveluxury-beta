# 12 — Plan de Rollback Controlado

Si tras revisar o integrar el PR se detecta cualquier incidencia en staging:
1. **Sin migraciones destructivas:** Esta rama no altera tablas de PostgreSQL ni borra registros históricos; el rollback es 100% reversible en Git.
2. **Reversión del merge en rama de integración:**
   ```bash
   git revert -m 1 <MERGE_COMMIT_SHA>
   ```
3. **O cierre/descarte del PR:** Mantener `master` intacta en `cea3762` mientras se corrige en `feat/cleanup-privacy-legal-rbac`.
4. **Verificación post-rollback:** Ejecutar `npm test`, `python -m unittest` y validar `/health` en staging.
