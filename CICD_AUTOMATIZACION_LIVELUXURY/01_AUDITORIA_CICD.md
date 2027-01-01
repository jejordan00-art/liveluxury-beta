# 01. Auditoría del Estado Actual de CI/CD (PROMPT 38)

- **Plataforma CI/CD existente:** GitHub Actions (`.github/workflows/ci-release-pipeline.yml` y `.github/workflows/build-android-apk.yml`).
- **Rama auditada:** `feat/cleanup-privacy-legal-rbac` (`master` intacto en `cea3762`).

| Elemento | Estado actual | Problema identificado | Acción aplicada / recomendada |
| --- | --- | --- | --- |
| CI/CD | GitHub Actions (`ci-release-pipeline.yml`) | No se disparaba en `push` a `feat/**` ni instalaba `requirements.txt` Python antes de `unittest` | Añadido trigger `'feat/**'`, `pip install -r apps/ai-service/requirements.txt` y guarda de `render.yaml` |
| Pruebas | `npm test` (`1882` pruebas) + Python `unittest` (`5`) | Ejecución remota en GitHub Actions pendiente de corrida | Ejecutadas localmente (`PASS`); remota `BLOCKED` |
| Linting / Formato | Sin `eslint`/`prettier`/`tsc` en `package.json` ni globales | No hay gate automático de estilo/lint | Documentado honestamente como `NOT_AVAILABLE` / `DEBT-03` |
| Seguridad | Semgrep + Trivy FS/Image + OWASP ZAP en workflow | Herramientas de escaneo no instaladas localmente | Configuradas en CI; ejecución remota `BLOCKED` |
| Dependencias | `0` deps npm en `@platform/api`; `requirements.txt` Python con `>=` | Sin `package-lock.json` ni lockfile Python con hashes | Fijar lockfile Python (`DEBT-03`) |
| Secretos | `generateValue: true` en `render.yaml`, `permissions: contents: read` | Secret Manager GCP sin conexión en vivo (`PROD-01`) | Mantener `contents: read` y cero secretos en artefactos |
| Releases | `git archive` + `.sha256` en CI, `RC-145-BETA-SANDBOX-1` | Sin tag definitivo (prohibido sin autorización) | Añadido `actions/upload-artifact@v4` solo para `.sha256` |
| Rollback | Migraciones `001`/`002` `.down.sql` + `git revert` | Sin pruebas de restore en vivo (`PROD-01`) | Documentado procedimiento paso a paso (`08_PLAN_ROLLBACK.md`) |
