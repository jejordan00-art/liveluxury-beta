# Estado CI/CD — LiveLuxury Beta (`RC-145-BETA-SANDBOX-1`)

- **Rama:** `feat/cleanup-privacy-legal-rbac` (`master` intacto en `cea3762`).
- **Pipeline:** `.github/workflows/ci-release-pipeline.yml` actualizado con trigger `'feat/**'`, `pip install -r apps/ai-service/requirements.txt`, guarda de flags en `render.yaml` y `actions/upload-artifact@v4` para `.sha256`.
- **Validaciones locales:** Paridad HTML `True`, `npm test` `1882/1882 PASS` (`157` suites) y Python AI `5/5 OK`.
- **Validaciones remotas:** `BLOCKED` (pendiente push a GitHub autorizado para correr Semgrep/Trivy/Docker/ZAP).
