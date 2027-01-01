# 04. Controles de Calidad y Bloqueo de Cambios

| Control | Criterio de bloqueo | Clasificación actual |
| --- | --- | --- |
| `npm test` (unitarias, integración, RBAC, finanzas sandbox) | Cualquier fallo o prueba omitida | `PASS` (local) / `BLOCKED` (remoto GitHub) |
| Python AI `unittest` | Cualquier fallo en `/health`, auth o `/inspect` | `PASS` (local) / `BLOCKED` (remoto GitHub) |
| Paridad `platform_showcase.html === index.html` | Hash distinto (`cmp -s` != 0) | `PASS` (local) |
| Guarda `render.yaml` (`sandbox`, `false`, `ENFORCE_STRICT_SESSION_AUTH`) | Ausencia o alteración de flags | `PASS` (local) |
| Linting / Formato (`eslint`, `prettier`, `tsc`) | Herramientas no instaladas en el proyecto | `NOT_APPLICABLE` / `BLOCKED` (`DEBT-03`) |
| Semgrep, Trivy FS/Image, OWASP ZAP | Hallazgos `CRITICAL`/`HIGH` (`exit-code: 1`) | `BLOCKED` (ejecución remota GitHub Actions pendiente) |
