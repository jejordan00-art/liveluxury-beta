# 09 — CI/CD, Gates de Seguridad y Automatización

**Estado:** `DONE_INTERNAL` (Workflow actualizado y validado sintácticamente; ejecución remota se dispara en GitHub Actions al hacer push).

## Mejoras Implementadas
- **Archivo:** `.github/workflows/ci-release-pipeline.yml`
- **Gates existentes conservados:**
  - Verificación de paridad `cmp -s platform_showcase.html index.html`.
  - Suite completa Node.js (`npm test`).
  - Pruebas del microservicio Python AI (`python -m unittest tests/test_api.py -v`).
  - Empaquetado reproducible (`release_dist/liveluxury-release.zip` + `.sha256`) y `production-gate` con aprobación manual.
- **Nuevos gates agregados:**
  1. `security-sast`: `semgrep/semgrep-action@v1` con reglas `p/security-audit` para detectar inyecciones, secretos y patrones inseguros.
  2. `security-sca`: `aquasecurity/trivy-action@0.28.0` (`scan-type: fs`, `severity: CRITICAL,HIGH`, `exit-code: '1'`, `ignore-unfixed: true`) para bloquear vulnerabilidades críticas/altas en dependencias antes de generar el artefacto de release.
