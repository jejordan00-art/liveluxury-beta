# 07 — Semgrep (SAST)

- **Configuración en CI:** `semgrep/semgrep-action@v1` con ruleset `p/security-audit` y `continue-on-error: false` en `.github/workflows/ci-release-pipeline.yml`.
- **Cobertura:** Inyección SQL, XSS, fallos de autenticación/autorización, exposición de secretos y configuraciones inseguras en TypeScript/JavaScript/Python.
- **Estado de ejecución local:** `BLOCKED` (`semgrep` CLI no instalado localmente); se ejecuta automáticamente en GitHub Actions en cada push/PR a `master`.
- **Política:** No suprimir hallazgos ni marcar como aprobado si el escaneo fue omitido.
