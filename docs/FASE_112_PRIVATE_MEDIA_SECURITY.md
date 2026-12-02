# FASE 112 — PRIVATE MEDIA SECURITY (93.0)

- Archivos ejecutables disfrazados (`.exe`, `.bat`, `.sh`, `.js`, `.ps1`) rechazados con `422 INVALID_MEDIA_FORMAT`.
- Metadatos EXIF/GPS eliminados (`exifStripped: true`).
- `privateStorageKey` jamás se expone al navegador y `signedDeliveryUrl` solo se emite tras verificar derecho en backend.
