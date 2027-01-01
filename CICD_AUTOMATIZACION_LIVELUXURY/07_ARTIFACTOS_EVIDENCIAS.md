# 07. Artefactos y Evidencias

- **Configurado en `.github/workflows/ci-release-pipeline.yml`:**
  - Archivo inmutable `release-${COMMIT_SHA}.zip` + checksum `release-${COMMIT_SHA}.zip.sha256`.
  - Subida de `release-*.zip.sha256` mediante `actions/upload-artifact@v4` con `retention-days: 14`.
- **Restricciones:** Sin credenciales, sin secretos, sin datos personales ni archivos de usuarios dentro de los artefactos.
- **Evidencias locales de pruebas:** Almacenadas en `CONSOLIDACION_MAESTRA_LIVELUXURY/`, `UAT_VALIDACION_USUARIOS_LIVELUXURY/`, `BACKUP_DISASTER_RECOVERY_LIVELUXURY/`, `PRIVACIDAD_AVANZADA_PROTECCION_DATOS_LIVELUXURY/`, `ESCALABILIDAD_RENDIMIENTO_LIVELUXURY/` y `CALIDAD_CODIGO_DEUDA_TECNICA_LIVELUXURY/`.
