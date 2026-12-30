# 08 — Trivy (SCA, IaC, Secretos y Contenedores)

- **Configuración en CI (`.github/workflows/ci-release-pipeline.yml`):**
  1. `scan-type: fs` con `scanners: vuln,config,secret`, `severity: CRITICAL,HIGH`, `exit-code: '1'`, `ignore-unfixed: true`.
  2. `docker build` + `scan-type: image` sobre `liveluxury-api:${{ github.sha }}` con `severity: CRITICAL,HIGH`, `exit-code: '1'`.
- **Estado de ejecución local:** `BLOCKED` (`trivy` y `docker` no están instalados en este equipo local); se ejecuta automáticamente en GitHub Actions.
