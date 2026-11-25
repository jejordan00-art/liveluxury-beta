# Diseño del Sistema DAM (Digital Asset Management)

- Separa `MediaAssetRecord` (original inmutable), `MediaVersionRecord` (derivados y exportaciones), `MediaProcessingJob` (cola asíncrona) y `SignedPrivateUrlRecord` (accesos temporales revocables).
