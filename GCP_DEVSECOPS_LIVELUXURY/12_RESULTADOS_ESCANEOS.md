# 12 — Resultados Reales de Escaneos y Pruebas (2026-12-30)

| Prueba / Escáner | Estado | Resultado Observado |
|---|---|---|
| `npm test` (Node.js) | **PASS** | `1867/1867` pruebas aprobadas en `153` suites (`0` fallos, `27.43s`) |
| Python AI (`unittest`) | **PASS** | `5/5` pruebas aprobadas (`0.671s`) |
| Seguridad HTTP (`auth-http-security.test.ts`) | **PASS** | `9/9` aprobadas (cookie HttpOnly, `strictAuth`, anti-escalación `403`, path traversal `404`, cabeceras OWASP) |
| Búsqueda regex de secretos en `apps/` y `packages/` | **PASS** | `0` claves `AIza*`, llaves privadas PEM ni `sk_live_*` |
| Semgrep CLI local | **BLOCKED** | `semgrep` no instalado localmente (configurado en GitHub Actions) |
| Trivy / Docker local | **BLOCKED** | `trivy` y `docker` no instalados localmente (configurados en GitHub Actions) |
| GCP Cloud Run / IAM / Secret Manager en vivo | **BLOCKED** | `gcloud` no instalado y sin credenciales GCP |
| OWASP ZAP DAST | **BLOCKED (pendiente)** | Configurado en `workflow_dispatch`; pendiente ejecución en GitHub Actions |
