# 09 — Hallazgos y Correcciones

- **Vulnerabilidades críticas o altas pendientes en código:** `0`.
- **Observaciones documentadas:**
  1. **CI/CD Remoto (`BLOCKED` localmente):** `semgrep`, `trivy` y `docker` no están instalados en este equipo local; los escaneos `p/security-audit`, Trivy FS/Image y OWASP ZAP se ejecutarán al abrir/subir el Pull Request en GitHub Actions.
  2. **Pendientes Jurídicos:** Razón social, domicilio, correo oficial de privacidad/DPO y jurisdicción siguen marcados como `[PENDIENTE DE CONFIRMACIÓN LEGAL]` en las vistas públicas y borradores.
  3. **Exclusión Docker menor:** Añadir `AUDITORIA_INTEGRACION_LIVELUXURY` a `.dockerignore` para mantener la imagen mínima si se sube el directorio al contexto de build.
