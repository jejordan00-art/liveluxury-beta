# 06 — Pipeline CI/CD Seguro (`.github/workflows/ci-release-pipeline.yml`)

## Flujo de Gates Configurado
1. **Paridad Frontend:** `cmp -s platform_showcase.html index.html`.
2. **Pruebas Automatizadas:** `npm test` (0 omitidas) + `python -m unittest discover -s apps/ai-service/tests`.
3. **SAST (Semgrep):** `semgrep/semgrep-action@v1` (`config: p/security-audit`, `continue-on-error: false`).
4. **SCA / IaC / Secretos (Trivy FS):** `aquasecurity/trivy-action@0.28.0` (`scanners: vuln,config,secret`, `severity: CRITICAL,HIGH`, `exit-code: '1'`).
5. **Contenedor (Docker + Trivy Image):** `docker build` + escaneo de imagen `CRITICAL,HIGH` con `exit-code: '1'`.
6. **DAST Staging (OWASP ZAP):** Job `dast-staging-zap` (`zaproxy/action-baseline@v0.14.0`) restringido a `workflow_dispatch` sobre `staging_url` autorizado.
7. **Artefacto & Gate Manual:** ZIP inmutable + SHA-256 y `production-gate` con aprobación humana obligatoria.
