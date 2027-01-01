# 05. Archivos y Almacenamiento

- **Activos contemplados:** Imágenes, videos, evidencias de moderación, adjuntos de soporte (`SupportOperationsHub`) y metadatos de protección (`CreatorContentProtectionEngine`: `SHA-256`, `pHash`, URLs firmadas HMAC).
- **Protección de acceso:** `SupportOperationsHub.getAttachment` bloquea acceso ajeno (`403`); nunca se almacenan documentos de identidad reales en pruebas.
- **Estado en nube:** **`BLOCKED`** (sin bucket S3/GCS aprovisionado para verificar versionado, Object Lock/inmutabilidad o restauración real de objetos).
