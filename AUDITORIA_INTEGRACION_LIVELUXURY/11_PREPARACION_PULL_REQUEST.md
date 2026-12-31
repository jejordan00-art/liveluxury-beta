# 11 — Preparación del Pull Request (`feat/cleanup-privacy-legal-rbac` -> `master`)

## Título Propuesto
`feat(cleanup-privacy-legal): restrict TEST/faucet tools to ADMIN, add legal acceptance & public legal sections`

## Descripción del PR
- **Resumen Ejecutivo:** Limpieza comercial de la interfaz pública (`platform_showcase.html` / `index.html`), separación estricta de herramientas `TEST`/Faucet/Simulador/Ledger para `ADMIN`/`SUPER_ADMIN` en frontend y backend, e implementación de secciones legales públicas + sistema de aceptación explícita versionada.
- **DevSecOps:** Compatible con `.github/workflows/ci-release-pipeline.yml` (Semgrep, Trivy FS/Image, OWASP ZAP staging) y `Dockerfile` (`USER node`, flags sandbox).
- **Privacidad, RBAC y Legal:** `handleFaucet`, `POST /api/wallet/faucet` y `/api/v1/ledger/faucet` restringidos a `ADMIN`/`SUPER_ADMIN` (`403 FORBIDDEN_ROLE`); `LegalAcceptanceService` (`/api/v1/legal/*`) con historial inmutable y protección BOLA/IDOR (`403`).
- **Pruebas:** `npm test` (`1868/1868` en `154` suites), Python AI (`5/5`), Seguridad/Legal/Ledger/Wallet (`24/24`), paridad HTML (`True`).
- **Riesgos / Bloqueos:** Escaneos Semgrep/Trivy/ZAP pendientes de ejecución en GitHub Actions al subir el PR; datos legales societarios pendientes de confirmación jurídica.
- **Rollback:** Ver `12_PLAN_ROLLBACK.md` (revertir commit de merge sin afectar `ledger-engine.ts` ni esquema DB).
