# 10 — Resultados Reales de Pruebas (Auditoría de Integración)

| Suite / Verificación | Comando | Resultado Real |
|---|---|---|
| Regresión completa Node.js | `npm test` | **1868/1868 PASS** (`154` suites, `0` fail, `0` skipped, `27.26 s`) |
| Microservicio Python AI | `python -m unittest apps/ai-service/tests/test_api.py -v` | **5/5 PASS** (`0.514 s`) |
| Seguridad HTTP, Legal, Ledger y Wallet | `node --experimental-strip-types --test ...` | **24/24 PASS** (`3` suites, `0` fail, `4.44 s`) |
| Paridad binaria frontend | `(Get-FileHash platform_showcase.html).Hash -eq (Get-FileHash index.html).Hash` | **True** |
| Semgrep / Trivy / OWASP ZAP | GitHub Actions | **BLOCKED local** (pendiente ejecución remota en PR) |
