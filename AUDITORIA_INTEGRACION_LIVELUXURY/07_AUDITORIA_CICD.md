# 07 — Auditoría del Pipeline CI/CD (`.github/workflows/ci-release-pipeline.yml`)

| Job / Paso | Configuración | Estado de Ejecución Local |
|---|---|---|
| Paridad `cmp -s platform_showcase.html index.html` | Configurado y bloqueante | **PASS** (verificado localmente `True`) |
| `npm test` + Python `unittest` | Configurado y bloqueante | **PASS** (`1868/1868` y `5/5`) |
| Semgrep SAST (`p/security-audit`) | `semgrep/semgrep-action@v1` (`continue-on-error: false`) | **BLOCKED local** (pendiente corrida en GitHub Actions) |
| Trivy FS (`vuln,config,secret`) + Docker Image (`CRITICAL,HIGH`) | `aquasecurity/trivy-action@0.28.0` (`exit-code: '1'`) | **BLOCKED local** (pendiente corrida en GitHub Actions) |
| OWASP ZAP Baseline (`dast-staging-zap`) | `workflow_dispatch` sobre `staging_url` autorizado | **BLOCKED local** (disparo manual en GitHub Actions) |
| `production-gate` | Requiere `environment: production` con aprobación manual | **Configurado correctamente** |
