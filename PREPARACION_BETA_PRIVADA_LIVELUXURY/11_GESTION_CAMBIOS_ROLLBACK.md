# 11. Gestión de Cambios y Rollback durante la Beta

- **Flujo obligatorio:** Rama aislada -> revisión de código -> pruebas focalizadas + `npm test` + Python AI `unittest` -> pipeline CI (`.github/workflows/ci-release-pipeline.yml`: Semgrep, Trivy, ZAP) -> aprobación explícita antes de merge a `master`.
- **Revisión reforzada:** Todo cambio en `auth/`, `ledger/`, `payments/`, `legal/`, `data-governance/` o `controlled-beta/` exige pruebas de regresión RBAC/IDOR y verificación de paridad `index.html === platform_showcase.html`.
- **Rollback:** Despliegue inmutable por revisión en Cloud Run/Docker y migraciones reversibles (`001_*.down.sql`, `002_*.down.sql` sin `DROP TABLE`).
