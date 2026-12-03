# FASE 120 — GUÍA DE DESPLIEGUE REPRODUCIBLE Y ROLLBACK

1. **Pre-Despliegue:** Verificar `npm test`, `python -m unittest apps/ai-service/tests/test_api.py`, `node scripts/check_html_js.cjs` y `fc /b index.html platform_showcase.html`.
2. **Separación de Entornos:** Mantener `development`, `testing`, `staging` y `production` aislados, con `realMoneyEnabled=false` y `broadcastEnabled=false` por defecto.
3. **Migraciones y Backup:** Ejecutar respaldo cifrado SHA-256 previo y probar restauración aislada antes de aplicar migraciones aditivas.
4. **Rollback:** Conservar artefacto N-1, deshabilitar feature flags vía `GlobalAdminCommandCenterEngine` o activar `broadcast.security_lock` (`SUPER_ADMIN`).
