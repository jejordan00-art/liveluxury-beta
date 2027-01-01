# 05. Seguridad del Pipeline

- **Mínimo privilegio:** `permissions: contents: read` en `.github/workflows/ci-release-pipeline.yml`.
- **Prevención de despliegues accidentales:** `production-gate` exige `workflow_dispatch` manual y `environment: production` con aprobación humana; `REAL_PAYMENTS_ENABLED=false` y `BROADCAST_ENABLED=false` verificados por guarda en CI.
- **Protección de secretos y artefactos:** Ningún secreto se imprime en logs ni se incluye en `actions/upload-artifact@v4` (solo se sube el archivo `.sha256` con retención de `14` días).
- **Pendiente externo:** Activar reglas de Branch Protection en GitHub (`master` protegido exigiendo `ci-verify` y revisión humana; `BLOCKED` al no haber acceso remoto a configuración del repo en GitHub).
