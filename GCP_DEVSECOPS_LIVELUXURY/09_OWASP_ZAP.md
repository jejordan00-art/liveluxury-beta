# 09 — OWASP ZAP (DAST Controlado en Staging)

- **Configuración en CI (`.github/workflows/ci-release-pipeline.yml`):**
  - Job `dast-staging-zap` usando `zaproxy/action-baseline@v0.14.0` (`fail_action: true`).
  - Se ejecuta **únicamente** bajo disparo manual `workflow_dispatch` con `staging_url` autorizado (`https://liveluxury-beta-81435484397.us-east1.run.app`), nunca contra producción ni de forma agresiva automática.
- **Estado actual:** Configurado en workflow; pendiente de ejecución manual en GitHub Actions sobre staging.
