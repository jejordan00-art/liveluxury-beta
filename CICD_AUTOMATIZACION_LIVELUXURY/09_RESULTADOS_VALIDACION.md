# 09. Resultados de Validación (Local vs Remoto)

| Validación | Resultado observado | Clasificación |
| --- | --- | --- |
| Paridad `index.html === platform_showcase.html` (`Get-FileHash`) | `True` | `PASS` |
| Banderas obligatorias en `render.yaml` (`ENFORCE_STRICT_SESSION_AUTH`, `sandbox`, `false`) | Verificadas intactas | `PASS` |
| `npm test` (monorepo Node.js completo) | `1882/1882 PASS` en `157` suites (`0` fallos, `24670.6211ms`) | `PASS` |
| Python AI `unittest` (`apps/ai-service/tests/test_api.py`) | `5/5 OK` (`0.287s`) | `PASS` |
| Linter / Formatter (`eslint`, `prettier`, `tsc`) | No instalados en proyecto | `NOT_APPLICABLE` / `BLOCKED` |
| Corrida remota GitHub Actions (`Semgrep`, `Trivy`, `Docker build`, `OWASP ZAP`) | Sin acceso remoto / herramientas no locales | `BLOCKED` |
